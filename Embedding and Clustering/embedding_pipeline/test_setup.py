"""
Test script to verify the embedding pipeline setup and functionality.
Run this before starting the full pipeline.
"""
import sys
from pathlib import Path


def test_imports():
    """Test if all required packages are installed."""
    print("\n" + "="*60)
    print("🔧 Testing Package Imports")
    print("="*60)
    
    packages = {
        'pymongo': 'pymongo',
        'psycopg': 'psycopg',
        'sentence_transformers': 'sentence-transformers',
        'dotenv': 'python-dotenv',
        'google.genai': 'google-genai',
        'tqdm': 'tqdm',
        'numpy': 'numpy'
    }
    
    all_good = True
    for module_name, package_name in packages.items():
        try:
            __import__(module_name)
            print(f"✅ {package_name:30} installed")
        except ImportError:
            print(f"❌ {package_name:30} MISSING")
            all_good = False
    
    if all_good:
        print("\n✅ All required packages are installed")
    else:
        print("\n❌ Some packages are missing. Run: pip install -r requirements.txt")
    
    return all_good


def test_env_file():
    """Test if .env file exists and has required variables."""
    print("\n" + "="*60)
    print("🔧 Testing Environment Configuration")
    print("="*60)
    
    env_file = Path('.env')
    
    if not env_file.exists():
        print("❌ .env file not found")
        print("   Create it from .env.example: copy .env.example .env")
        return False
    
    print("✅ .env file exists")
    
    # Load and check variables
    try:
        from config import Config
        
        checks = {
            'MONGO_URI': Config.MONGO_URI,
            'POSTGRE_URI': Config.POSTGRE_URI,
            'GEMINI_API_KEY': Config.GEMINI_API_KEY
        }
        
        all_good = True
        for var_name, var_value in checks.items():
            if var_value and len(var_value) > 10:
                print(f"✅ {var_name:15} is set")
            else:
                print(f"❌ {var_name:15} is NOT SET")
                all_good = False
        
        if all_good:
            print("\n✅ All environment variables are configured")
        else:
            print("\n❌ Please update .env file with your credentials")
        
        return all_good
        
    except Exception as e:
        print(f"❌ Error loading config: {e}")
        return False


def test_mongodb_connection():
    """Test MongoDB connection."""
    print("\n" + "="*60)
    print("🔧 Testing MongoDB Connection")
    print("="*60)
    
    try:
        from pymongo import MongoClient
        from config import Config
        
        print("Connecting to MongoDB...")
        client = MongoClient(Config.MONGO_URI, serverSelectionTimeoutMS=5000)
        client.server_info()
        
        db = client[Config.MONGO_DB]
        collection = db[Config.MONGO_COLLECTION]
        count = collection.count_documents({})
        
        print(f"✅ Connected to MongoDB")
        print(f"   Database: {Config.MONGO_DB}")
        print(f"   Collection: {Config.MONGO_COLLECTION}")
        print(f"   Total channels: {count:,}")
        
        if count == 0:
            print("⚠️  Warning: No channels found in MongoDB")
        
        # Test fetching one channel
        sample = collection.find_one()
        if sample:
            print(f"   Sample channel ID: {sample.get('_id')}")
        
        client.close()
        return True
        
    except Exception as e:
        print(f"❌ MongoDB connection failed: {e}")
        return False


def test_postgresql_connection():
    """Test PostgreSQL connection."""
    print("\n" + "="*60)
    print("🔧 Testing PostgreSQL Connection")
    print("="*60)
    
    try:
        import psycopg
        from config import Config
        
        print("Connecting to PostgreSQL...")
        conn = psycopg.connect(Config.POSTGRE_URI)
        
        with conn.cursor() as cur:
            # Check PostgreSQL version
            cur.execute("SELECT version();")
            version = cur.fetchone()[0]
            print(f"✅ Connected to PostgreSQL")
            print(f"   Version: {version.split(',')[0]}")
            
            # Check pgvector extension
            cur.execute("""
                SELECT COUNT(*) 
                FROM pg_extension 
                WHERE extname = 'vector'
            """)
            has_pgvector = cur.fetchone()[0] > 0
            
            if has_pgvector:
                print("✅ pgvector extension is installed")
            else:
                print("❌ pgvector extension is NOT installed")
                print("   Run: CREATE EXTENSION vector;")
                conn.close()
                return False
            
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
                print(f"✅ Table '{Config.EMBEDDING_TABLE}' exists")
                print(f"   Embeddings stored: {count:,}")
            else:
                print(f"ℹ️  Table '{Config.EMBEDDING_TABLE}' does not exist yet")
                print("   It will be created automatically when you run the pipeline")
        
        conn.close()
        return True
        
    except Exception as e:
        print(f"❌ PostgreSQL connection failed: {e}")
        return False


def test_gemini_api():
    """Test Google Gemini API connection."""
    print("\n" + "="*60)
    print("🔧 Testing Google Gemini API")
    print("="*60)
    
    try:
        from gemini_service import GeminiService
        
        print("Testing Gemini API connection...")
        service = GeminiService()
        
        if service.test_connection():
            print("✅ Gemini API is working correctly")
            return True
        else:
            print("❌ Gemini API test failed")
            return False
        
    except Exception as e:
        print(f"❌ Gemini API test failed: {e}")
        print("   Check your GEMINI_API_KEY in .env file")
        return False


def test_embedding_model():
    """Test embedding model loading."""
    print("\n" + "="*60)
    print("🔧 Testing Embedding Model")
    print("="*60)
    
    try:
        from sentence_transformers import SentenceTransformer
        from config import Config
        
        print(f"Loading model: {Config.EMBEDDING_MODEL_NAME}")
        print("(This may take a while on first run - downloading ~500MB)")
        
        model = SentenceTransformer(Config.EMBEDDING_MODEL_NAME)
        
        # Test embedding generation
        test_text = "This is a test sentence for embedding generation"
        embedding = model.encode(test_text)
        
        print(f"✅ Embedding model loaded successfully")
        print(f"   Model: {Config.EMBEDDING_MODEL_NAME}")
        print(f"   Embedding dimension: {len(embedding)}")
        print(f"   Sample embedding: [{embedding[0]:.4f}, {embedding[1]:.4f}, ...]")
        
        return True
        
    except Exception as e:
        print(f"❌ Embedding model test failed: {e}")
        return False


def test_data_processor():
    """Test data processing functions."""
    print("\n" + "="*60)
    print("🔧 Testing Data Processor")
    print("="*60)
    
    try:
        from data_processor import DataProcessor
        
        # Test text cleaning
        test_text = "Hello! 👋 Check out http://example.com for more 🎉🎉🎉"
        cleaned = DataProcessor.clean_text(test_text)
        
        print("✅ Data processor is working")
        print(f"   Original: {test_text}")
        print(f"   Cleaned: {cleaned}")
        
        # Test with sample MongoDB document
        sample_doc = {
            'data': {
                'channel_info': {
                    'snippet': {'title': 'Test Channel'},
                    'statistics': {'subscriberCount': '1000'}
                }
            }
        }
        
        formatted = DataProcessor.format_channel_data_for_llm(sample_doc)
        print(f"\n   Sample format output: {formatted[:100]}...")
        
        return True
        
    except Exception as e:
        print(f"❌ Data processor test failed: {e}")
        return False


def run_all_tests():
    """Run all tests."""
    print("\n" + "="*60)
    print("🚀 EMBEDDING PIPELINE SYSTEM TEST")
    print("="*60)
    
    results = {
        "Package Imports": test_imports(),
        "Environment Config": test_env_file(),
        "MongoDB Connection": test_mongodb_connection(),
        "PostgreSQL Connection": test_postgresql_connection(),
        "Gemini API": test_gemini_api(),
        "Embedding Model": test_embedding_model(),
        "Data Processor": test_data_processor()
    }
    
    # Summary
    print("\n" + "="*60)
    print("📊 TEST SUMMARY")
    print("="*60)
    
    passed = sum(results.values())
    total = len(results)
    
    for test_name, result in results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{test_name:25} {status}")
    
    print("="*60)
    print(f"Total: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 All tests passed! You're ready to run the pipeline.")
        print("\nNext steps:")
        print("  1. Review settings in config.py if needed")
        print("  2. Run: python main.py")
        print("  3. Monitor progress: python utils.py progress")
        return True
    else:
        print("\n⚠️  Some tests failed. Please fix the issues above before running the pipeline.")
        return False


def main():
    """Main test function."""
    try:
        success = run_all_tests()
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\nTest interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Unexpected error: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
