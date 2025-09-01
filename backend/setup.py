#!/usr/bin/env python3
"""
Setup script for InfluesCO Backend
This script helps with initial setup and creates an admin user
"""

import asyncio
import sys
from getpass import getpass

# Add the app directory to Python path
sys.path.append('.')

from app.database import db
from app.services.auth_service import AuthService


async def create_admin_user():
    """Create an admin user interactively"""
    print("=== InfluesCO Admin User Setup ===\n")
    
    try:
        # Connect to database
        await db.connect_db()
        print("✓ Connected to database\n")
        
        # Get admin details
        email = input("Admin email: ").strip()
        if not email:
            print("Email is required!")
            return
        
        # Check if admin already exists
        existing_user = await AuthService.get_user_by_email(email)
        if existing_user:
            print(f"❌ User with email '{email}' already exists!")
            return
        
        full_name = input("Full name: ").strip()
        if not full_name:
            print("Full name is required!")
            return
        
        password = getpass("Password (min 8 characters): ")
        if len(password) < 8:
            print("Password must be at least 8 characters!")
            return
        
        confirm_password = getpass("Confirm password: ")
        if password != confirm_password:
            print("Passwords don't match!")
            return
        
        # Create admin user
        admin_user = await AuthService.create_user(
            email=email,
            password=password,
            full_name=full_name,
            role="admin"
        )
        
        print(f"\n✓ Admin user created successfully!")
        print(f"  Email: {admin_user.email}")
        print(f"  Name: {admin_user.full_name}")
        print(f"  Role: {admin_user.role}")
        print(f"  ID: {admin_user.id}")
        
    except Exception as e:
        print(f"❌ Error creating admin user: {e}")
    finally:
        await db.close_db()


async def test_connection():
    """Test database connection"""
    print("=== InfluesCO Database Connection Test ===\n")
    
    try:
        await db.connect_db()
        print("✓ Database connection successful!")
        print("✓ Beanie initialization successful!")
        
        # Test basic operations
        user_count = await AuthService.get_user_by_email("nonexistent@example.com")
        print("✓ Database queries working!")
        
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        print("\nPlease check:")
        print("1. MongoDB is running")
        print("2. MONGODB_URL in .env is correct")
        print("3. Network connectivity")
    finally:
        await db.close_db()


def print_help():
    """Print help information"""
    print("=== InfluesCO Setup Script ===\n")
    print("Usage: python setup.py [command]\n")
    print("Commands:")
    print("  admin     Create an admin user")
    print("  test      Test database connection")
    print("  help      Show this help message")
    print("\nExample:")
    print("  python setup.py admin")


async def main():
    """Main function"""
    if len(sys.argv) < 2:
        print_help()
        return
    
    command = sys.argv[1].lower()
    
    if command == "admin":
        await create_admin_user()
    elif command == "test":
        await test_connection()
    elif command == "help":
        print_help()
    else:
        print(f"Unknown command: {command}")
        print_help()


if __name__ == "__main__":
    asyncio.run(main())
