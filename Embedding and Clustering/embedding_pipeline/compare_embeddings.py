"""
Comparison script to evaluate old vs new embeddings quality.
Run this after the pipeline completes to see improvements.
"""
import asyncio
from typing import List, Dict
from sentence_transformers import SentenceTransformer
import psycopg
from config import Config


class EmbeddingComparison:
    """Compare results from old and new embedding tables."""
    
    def __init__(self):
        self.model = SentenceTransformer(Config.EMBEDDING_MODEL_NAME)
        self.conn = None
    
    def connect(self):
        """Connect to PostgreSQL."""
        self.conn = psycopg.connect(Config.POSTGRE_URI)
    
    def close(self):
        """Close connection."""
        if self.conn:
            self.conn.close()
    
    def search_old_table(self, query_embedding: List[float], limit: int = 10) -> List[Dict]:
        """Search in old embedding table."""
        try:
            with self.conn.cursor() as cur:
                cur.execute("""
                    SELECT 
                        channel_id,
                        channel_title,
                        channel_description,
                        subscriber_count,
                        embedding <=> %s::vector AS distance
                    FROM channel_embeddings
                    ORDER BY distance ASC
                    LIMIT %s;
                """, (query_embedding, limit))
                
                results = []
                for row in cur.fetchall():
                    results.append({
                        'channel_id': row[0],
                        'channel_title': row[1],
                        'channel_description': row[2][:100] if row[2] else '',
                        'subscriber_count': int(row[3]) if row[3] else 0,
                        'distance': float(row[4]),
                        'similarity': 1 / (1 + float(row[4]))
                    })
                return results
        except Exception as e:
            print(f"Old table search error: {e}")
            return []
    
    def search_new_table(self, query_embedding: List[float], limit: int = 10) -> List[Dict]:
        """Search in new embedding table."""
        try:
            with self.conn.cursor() as cur:
                cur.execute(f"""
                    SELECT 
                        channel_id,
                        channel_title,
                        llm_profile,
                        subscriber_count,
                        embedding <=> %s::vector AS distance
                    FROM {Config.EMBEDDING_TABLE}
                    ORDER BY distance ASC
                    LIMIT %s;
                """, (query_embedding, limit))
                
                results = []
                for row in cur.fetchall():
                    results.append({
                        'channel_id': row[0],
                        'channel_title': row[1],
                        'llm_profile': row[2][:150] if row[2] else '',
                        'subscriber_count': int(row[3]) if row[3] else 0,
                        'distance': float(row[4]),
                        'similarity': 1 / (1 + float(row[4]))
                    })
                return results
        except Exception as e:
            print(f"New table search error: {e}")
            return []
    
    def compare_results(self, brand_description: str, limit: int = 10):
        """Compare search results from both tables."""
        print("\n" + "="*80)
        print(f"🔍 COMPARING EMBEDDINGS FOR BRAND DESCRIPTION")
        print("="*80)
        print(f"\nBrand: {brand_description}\n")
        
        # Generate embedding for brand description
        print("Generating query embedding...")
        query_embedding = self.model.encode(brand_description).tolist()
        
        # Search both tables
        print("Searching old table (channel_embeddings)...")
        old_results = self.search_old_table(query_embedding, limit)
        
        print(f"Searching new table ({Config.EMBEDDING_TABLE})...")
        new_results = self.search_new_table(query_embedding, limit)
        
        # Display results side by side
        print("\n" + "="*80)
        print("📊 RESULTS COMPARISON")
        print("="*80)
        
        print("\n" + "-"*80)
        print("OLD EMBEDDINGS (channel_embeddings)")
        print("-"*80)
        
        if not old_results:
            print("❌ No results from old table (table may not exist)")
        else:
            for i, result in enumerate(old_results, 1):
                print(f"\n{i}. {result['channel_title']}")
                print(f"   Channel ID: {result['channel_id']}")
                print(f"   Subscribers: {result['subscriber_count']:,}")
                print(f"   Similarity: {result['similarity']:.4f}")
                print(f"   Description: {result['channel_description']}...")
        
        print("\n" + "-"*80)
        print(f"NEW EMBEDDINGS ({Config.EMBEDDING_TABLE})")
        print("-"*80)
        
        if not new_results:
            print("❌ No results from new table")
        else:
            for i, result in enumerate(new_results, 1):
                print(f"\n{i}. {result['channel_title']}")
                print(f"   Channel ID: {result['channel_id']}")
                print(f"   Subscribers: {result['subscriber_count']:,}")
                print(f"   Similarity: {result['similarity']:.4f}")
                print(f"   LLM Profile: {result['llm_profile']}...")
        
        # Analyze differences
        print("\n" + "="*80)
        print("📈 ANALYSIS")
        print("="*80)
        
        if old_results and new_results:
            # Check overlap
            old_ids = set(r['channel_id'] for r in old_results)
            new_ids = set(r['channel_id'] for r in new_results)
            overlap = len(old_ids & new_ids)
            
            print(f"\n✓ Channels in common: {overlap}/{limit}")
            print(f"✓ New unique channels: {len(new_ids - old_ids)}")
            print(f"✓ Old unique channels: {len(old_ids - new_ids)}")
            
            # Compare similarity scores
            old_avg_sim = sum(r['similarity'] for r in old_results) / len(old_results)
            new_avg_sim = sum(r['similarity'] for r in new_results) / len(new_results)
            
            print(f"\n✓ Old average similarity: {old_avg_sim:.4f}")
            print(f"✓ New average similarity: {new_avg_sim:.4f}")
            
            if new_avg_sim > old_avg_sim:
                improvement = ((new_avg_sim - old_avg_sim) / old_avg_sim) * 100
                print(f"✅ Improvement: +{improvement:.2f}%")
            else:
                decline = ((old_avg_sim - new_avg_sim) / old_avg_sim) * 100
                print(f"⚠️  Similarity change: -{decline:.2f}%")
            
            # Show channels that changed ranking
            if overlap < limit:
                print(f"\n✓ Ranking changes detected:")
                print(f"  - {len(new_ids - old_ids)} new channels appeared in top {limit}")
                print(f"  - {len(old_ids - new_ids)} old channels dropped out of top {limit}")
        
        print("\n" + "="*80)


def run_test_queries():
    """Run comparison on multiple test queries."""
    test_queries = [
        "STEM educational toys for toddlers aged 2-5, focusing on science and engineering",
        "Healthy meal kits for busy professionals and families",
        "Technology reviews and gadget recommendations",
        "Fashion and lifestyle content for young adults",
        "Travel vlogs and adventure content"
    ]
    
    print("\n" + "="*80)
    print("🚀 RUNNING COMPREHENSIVE COMPARISON")
    print("="*80)
    print(f"\nTesting {len(test_queries)} different brand descriptions...\n")
    
    comparator = EmbeddingComparison()
    comparator.connect()
    
    try:
        for i, query in enumerate(test_queries, 1):
            print(f"\n{'#'*80}")
            print(f"TEST {i}/{len(test_queries)}")
            print(f"{'#'*80}")
            
            comparator.compare_results(query, limit=5)
            
            if i < len(test_queries):
                input("\nPress Enter to continue to next test...")
    
    finally:
        comparator.close()
    
    print("\n" + "="*80)
    print("✅ COMPARISON COMPLETE")
    print("="*80)
    print("\nSummary:")
    print("- Review the results above to see improvements")
    print("- New embeddings should show better brand-channel alignment")
    print("- LLM profiles provide more context than raw descriptions")
    print("- Higher similarity scores indicate better matching")
    print("\n")


def run_single_query():
    """Run comparison on a single custom query."""
    print("\n" + "="*80)
    print("🎯 CUSTOM BRAND DESCRIPTION COMPARISON")
    print("="*80)
    
    print("\nEnter your brand description:")
    brand_description = input("> ").strip()
    
    if not brand_description:
        print("❌ No description provided. Exiting.")
        return
    
    comparator = EmbeddingComparison()
    comparator.connect()
    
    try:
        comparator.compare_results(brand_description, limit=10)
    finally:
        comparator.close()


def show_profile_samples():
    """Show sample LLM profiles from the new table."""
    print("\n" + "="*80)
    print("📝 SAMPLE LLM-GENERATED PROFILES")
    print("="*80)
    
    try:
        conn = psycopg.connect(Config.POSTGRE_URI)
        with conn.cursor() as cur:
            cur.execute(f"""
                SELECT 
                    channel_title,
                    channel_description,
                    llm_profile,
                    subscriber_count
                FROM {Config.EMBEDDING_TABLE}
                ORDER BY subscriber_count DESC
                LIMIT 5;
            """)
            
            results = cur.fetchall()
            
            if not results:
                print("\n❌ No profiles found. Run the pipeline first.")
                return
            
            for i, (title, old_desc, new_profile, subs) in enumerate(results, 1):
                print(f"\n{'-'*80}")
                print(f"Channel {i}: {title}")
                print(f"Subscribers: {subs:,}")
                print(f"{'-'*80}")
                
                print("\n📄 OLD (Raw Description):")
                print(f"   {old_desc[:200] if old_desc else 'N/A'}...")
                
                print("\n✨ NEW (LLM Profile):")
                for line in new_profile.split('\n'):
                    if line.strip():
                        print(f"   {line}")
                
                print()
        
        conn.close()
        
    except Exception as e:
        print(f"❌ Error: {e}")


def main():
    """Main function."""
    while True:
        print("\n" + "="*80)
        print("🔬 EMBEDDING COMPARISON TOOL")
        print("="*80)
        print("\nOptions:")
        print("  1. Run comprehensive test (5 sample queries)")
        print("  2. Compare with custom brand description")
        print("  3. View sample LLM profiles")
        print("  4. Exit")
        print()
        
        choice = input("Select option (1-4): ").strip()
        
        if choice == '1':
            run_test_queries()
        elif choice == '2':
            run_single_query()
        elif choice == '3':
            show_profile_samples()
        elif choice == '4':
            print("\n👋 Goodbye!")
            break
        else:
            print("\n❌ Invalid option. Please try again.")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n👋 Interrupted by user. Goodbye!")
    except Exception as e:
        print(f"\n❌ Error: {e}")
