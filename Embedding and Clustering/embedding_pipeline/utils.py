"""
Utility script for checking progress and debugging the pipeline.
"""
import json
import sys
from pathlib import Path
from config import Config


def load_progress():
    """Load and display progress information."""
    progress_file = Path(Config.PROGRESS_FILE)
    
    if not progress_file.exists():
        print("❌ No progress file found. Pipeline hasn't been run yet.")
        return None
    
    try:
        with open(progress_file, 'r') as f:
            data = json.load(f)
        return data
    except Exception as e:
        print(f"❌ Error reading progress file: {e}")
        return None


def display_progress():
    """Display current progress statistics."""
    data = load_progress()
    
    if not data:
        return
    
    stats = data.get('stats', {})
    processed_ids = data.get('processed_ids', [])
    failed_ids = data.get('failed_ids', {})
    
    total = stats.get('total_channels', 0)
    processed = stats.get('processed', 0)
    failed = stats.get('failed', 0)
    skipped = stats.get('skipped', 0)
    remaining = total - processed - failed - skipped
    percentage = (processed / total * 100) if total > 0 else 0
    
    print("\n" + "="*60)
    print("📊 EMBEDDING PIPELINE PROGRESS")
    print("="*60)
    print(f"Total Channels:        {total:,}")
    print(f"✅ Processed:          {processed:,} ({percentage:.2f}%)")
    print(f"⏭️  Skipped:            {skipped:,}")
    print(f"❌ Failed:             {failed:,}")
    print(f"⏳ Remaining:          {remaining:,}")
    print("="*60)
    
    if failed > 0:
        print(f"\n⚠️  {failed} channels failed to process:")
        for channel_id, error in list(failed_ids.items())[:10]:
            print(f"   • {channel_id}: {error[:80]}")
        if len(failed_ids) > 10:
            print(f"   ... and {len(failed_ids) - 10} more")
    
    if remaining > 0:
        print(f"\n💡 Run 'python main.py' to continue processing {remaining} remaining channels")
    else:
        print(f"\n🎉 All channels have been processed!")
    
    print()


def check_env():
    """Check if environment variables are properly set."""
    print("\n" + "="*60)
    print("🔧 ENVIRONMENT CONFIGURATION CHECK")
    print("="*60)
    
    env_file = Path(".env")
    if not env_file.exists():
        print("❌ .env file not found")
        print("   Run 'python setup.bat' or copy .env.example to .env")
        return False
    
    print("✅ .env file exists")
    
    # Check individual variables
    checks = {
        "MONGO_URI": Config.MONGO_URI,
        "POSTGRE_URI": Config.POSTGRE_URI,
        "GROQ_API_KEY": Config.GROQ_API_KEY
    }
    
    all_good = True
    for var_name, var_value in checks.items():
        if var_value and len(var_value) > 10:
            # Mask the value for security
            masked = var_value[:8] + "..." + var_value[-4:]
            print(f"✅ {var_name:15} = {masked}")
        else:
            print(f"❌ {var_name:15} = NOT SET or INVALID")
            all_good = False
    
    print("="*60)
    
    if all_good:
        print("✅ All environment variables are configured")
    else:
        print("❌ Some environment variables are missing. Please update .env file")
    
    print()
    return all_good


def test_connections():
    """Test database connections."""
    print("\n" + "="*60)
    print("🔌 DATABASE CONNECTION TEST")
    print("="*60)
    
    # Test MongoDB
    try:
        from pymongo import MongoClient
        print("Testing MongoDB connection...")
        client = MongoClient(Config.MONGO_URI, serverSelectionTimeoutMS=5000)
        client.server_info()
        db = client[Config.MONGO_DB]
        count = db[Config.MONGO_COLLECTION].count_documents({})
        print(f"✅ MongoDB connected successfully")
        print(f"   Database: {Config.MONGO_DB}")
        print(f"   Collection: {Config.MONGO_COLLECTION}")
        print(f"   Total channels: {count:,}")
        client.close()
    except Exception as e:
        print(f"❌ MongoDB connection failed: {e}")
    
    # Test PostgreSQL
    try:
        import psycopg
        print("\nTesting PostgreSQL connection...")
        conn = psycopg.connect(Config.POSTGRE_URI)
        with conn.cursor() as cur:
            cur.execute("SELECT version();")
            version = cur.fetchone()[0]
            print(f"✅ PostgreSQL connected successfully")
            print(f"   Version: {version.split(',')[0]}")
            
            # Check if table exists
            cur.execute(f"""
                SELECT COUNT(*) 
                FROM information_schema.tables 
                WHERE table_name = '{Config.EMBEDDING_TABLE}'
            """)
            table_exists = cur.fetchone()[0] > 0
            
            if table_exists:
                cur.execute(f"SELECT COUNT(*) FROM {Config.EMBEDDING_TABLE}")
                count = cur.fetchone()[0]
                print(f"   Table '{Config.EMBEDDING_TABLE}' exists")
                print(f"   Embeddings stored: {count:,}")
            else:
                print(f"   Table '{Config.EMBEDDING_TABLE}' does not exist yet")
                print(f"   It will be created when you run the pipeline")
        
        conn.close()
    except Exception as e:
        print(f"❌ PostgreSQL connection failed: {e}")
    
    print("="*60)
    print()


def show_sample_profiles():
    """Show sample LLM profiles from database."""
    try:
        import psycopg
        print("\n" + "="*60)
        print("📝 SAMPLE LLM-GENERATED PROFILES")
        print("="*60)
        
        conn = psycopg.connect(Config.POSTGRE_URI)
        with conn.cursor() as cur:
            cur.execute(f"""
                SELECT channel_id, channel_title, llm_profile 
                FROM {Config.EMBEDDING_TABLE} 
                LIMIT 3
            """)
            results = cur.fetchall()
            
            if not results:
                print("No profiles found yet. Run the pipeline first.")
            else:
                for i, (channel_id, title, profile) in enumerate(results, 1):
                    print(f"\n{i}. Channel: {title}")
                    print(f"   ID: {channel_id}")
                    print(f"   Profile:")
                    for line in profile.split('\n'):
                        if line.strip():
                            print(f"      {line}")
                    print()
        
        conn.close()
        print("="*60)
        print()
        
    except Exception as e:
        print(f"Could not retrieve sample profiles: {e}")


def reset_progress():
    """Reset progress file."""
    progress_file = Path(Config.PROGRESS_FILE)
    
    if not progress_file.exists():
        print("No progress file to reset.")
        return
    
    print(f"⚠️  This will delete {Config.PROGRESS_FILE} and reset all progress.")
    confirm = input("Are you sure? (yes/no): ")
    
    if confirm.lower() == 'yes':
        progress_file.unlink()
        print("✅ Progress reset successfully")
    else:
        print("❌ Reset cancelled")


def main():
    """Main utility function."""
    if len(sys.argv) > 1:
        command = sys.argv[1].lower()
        
        if command == "progress":
            display_progress()
        elif command == "check":
            check_env()
        elif command == "test":
            test_connections()
        elif command == "profiles":
            show_sample_profiles()
        elif command == "reset":
            reset_progress()
        elif command == "full":
            check_env()
            test_connections()
            display_progress()
        else:
            print(f"Unknown command: {command}")
            print_help()
    else:
        print_help()


def print_help():
    """Print help message."""
    print("\n" + "="*60)
    print("🛠️  EMBEDDING PIPELINE UTILITIES")
    print("="*60)
    print("\nUsage: python utils.py <command>")
    print("\nAvailable commands:")
    print("  progress  - Show current processing progress")
    print("  check     - Check environment configuration")
    print("  test      - Test database connections")
    print("  profiles  - Show sample LLM-generated profiles")
    print("  reset     - Reset progress (start from scratch)")
    print("  full      - Run all checks (check + test + progress)")
    print("\nExamples:")
    print("  python utils.py progress")
    print("  python utils.py full")
    print("="*60)
    print()


if __name__ == "__main__":
    main()
