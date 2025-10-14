"""
Main embedding pipeline orchestrator.
"""
import logging
import time
from typing import List
from tqdm import tqdm

from config import Config
from database import DatabaseManager
from data_processor import DataProcessor
from gemini_service import GeminiService
from embedding_service import EmbeddingService
from progress_tracker import ProgressTracker

logger = logging.getLogger(__name__)


class EmbeddingPipeline:
    """Main pipeline for processing channels and generating embeddings."""
    
    def __init__(self):
        """Initialize the pipeline."""
        logger.info("Initializing Embedding Pipeline...")
        
        # Initialize components
        self.db_manager = DatabaseManager()
        self.data_processor = DataProcessor()
        self.gemini_service = GeminiService()
        self.embedding_service = EmbeddingService()
        self.progress_tracker = ProgressTracker()
        
        logger.info("Pipeline initialized successfully")
    
    def setup(self):
        """Set up database connections and tables."""
        logger.info("Setting up pipeline...")
        
        # Connect to databases
        self.db_manager.connect_mongodb()
        self.db_manager.connect_postgresql()
        
        # Create embeddings table
        self.db_manager.create_embeddings_table()
        
        logger.info("Pipeline setup complete")
    
    def process_channel(self, channel_id: str) -> bool:
        """
        Process a single channel.
        
        Args:
            channel_id: Channel ID to process
            
        Returns:
            True if successful, False otherwise
        """
        try:
            # Get channel data from MongoDB
            channel_doc = self.db_manager.get_channel_by_id(channel_id)
            if not channel_doc:
                logger.warning(f"Channel {channel_id} not found in MongoDB")
                return False
            
            # Format data for LLM
            channel_data = self.data_processor.format_channel_data_for_llm(channel_doc)
            
            # Generate profile using Gemini
            llm_profile = self.gemini_service.generate_profile(channel_data)
            if not llm_profile:
                logger.error(f"Failed to generate profile for {channel_id}")
                return False
            
            # Generate embedding from profile
            embedding = self.embedding_service.generate_embedding(llm_profile)
            
            # Extract numeric features and metadata
            numeric_features = self.data_processor.extract_numeric_features(channel_doc)
            metadata = self.data_processor.extract_metadata(channel_doc)
            
            # Store in database
            success = self.db_manager.insert_embedding(
                channel_id=channel_id,
                embedding=embedding,
                llm_profile=llm_profile,
                numeric_features=numeric_features,
                metadata=metadata
            )
            
            if success:
                logger.info(f"Successfully processed channel {channel_id}")
                return True
            else:
                logger.error(f"Failed to store embedding for {channel_id}")
                return False
                
        except Exception as e:
            logger.error(f"Error processing channel {channel_id}: {e}")
            return False
    
    def process_batch(self, channel_ids: List[str]) -> int:
        """
        Process a batch of channels.
        
        Args:
            channel_ids: List of channel IDs to process
            
        Returns:
            Number of successfully processed channels
        """
        success_count = 0
        
        for channel_id in tqdm(channel_ids, desc="Processing batch"):
            # Skip if already processed
            if self.progress_tracker.is_processed(channel_id):
                logger.debug(f"Channel {channel_id} already processed, skipping")
                self.progress_tracker.mark_skipped()
                continue
            
            try:
                if self.process_channel(channel_id):
                    self.progress_tracker.mark_processed(channel_id)
                    success_count += 1
                else:
                    self.progress_tracker.mark_failed(channel_id, "Processing failed")
                    
            except Exception as e:
                logger.error(f"Unexpected error processing {channel_id}: {e}")
                self.progress_tracker.mark_failed(channel_id, str(e))
        
        return success_count
    
    def run(self, reset_progress: bool = False):
        """
        Run the complete pipeline.
        
        Args:
            reset_progress: If True, reset progress and start from scratch
        """
        try:
            # Reset progress if requested
            if reset_progress:
                logger.info("Resetting progress...")
                self.progress_tracker.reset()
            
            # Setup
            self.setup()
            
            # Get all channel IDs from MongoDB
            all_channel_ids = self.db_manager.get_all_channel_ids()
            self.progress_tracker.set_total(len(all_channel_ids))
            
            logger.info(f"Total channels to process: {len(all_channel_ids)}")
            
            # Show current progress
            summary = self.progress_tracker.get_summary()
            logger.info(f"Current progress: {summary['processed']}/{summary['total']} "
                       f"({summary['percentage']:.2f}%) processed")
            
            if summary['failed'] > 0:
                logger.info(f"Failed channels: {summary['failed']}")
            
            # Process in batches
            batch_size = Config.BATCH_SIZE
            total_batches = (len(all_channel_ids) + batch_size - 1) // batch_size
            
            logger.info(f"Processing in {total_batches} batches of {batch_size} channels each")
            
            for i in range(0, len(all_channel_ids), batch_size):
                batch = all_channel_ids[i:i + batch_size]
                batch_num = (i // batch_size) + 1
                
                logger.info(f"\n{'='*60}")
                logger.info(f"Processing batch {batch_num}/{total_batches}")
                logger.info(f"{'='*60}")
                
                try:
                    success_count = self.process_batch(batch)
                    logger.info(f"Batch {batch_num} completed: {success_count}/{len(batch)} successful")
                    
                except Exception as e:
                    logger.error(f"Stopping pipeline due to error: {e}")
                    break
                
                # Small delay between batches to avoid overwhelming APIs
                if batch_num < total_batches:
                    time.sleep(2)
            
            # Final summary
            final_summary = self.progress_tracker.get_summary()
            logger.info(f"\n{'='*60}")
            logger.info("PIPELINE COMPLETED")
            logger.info(f"{'='*60}")
            logger.info(f"Total channels: {final_summary['total']}")
            logger.info(f"Successfully processed: {final_summary['processed']}")
            logger.info(f"Failed: {final_summary['failed']}")
            logger.info(f"Skipped (already processed): {final_summary['skipped']}")
            logger.info(f"Remaining: {final_summary['remaining']}")
            logger.info(f"Progress: {final_summary['percentage']:.2f}%")
            logger.info(f"{'='*60}")
            
            if final_summary['failed'] > 0:
                logger.info(f"\nFailed channel IDs stored in: {self.progress_tracker.progress_file}")
            
        except Exception as e:
            logger.error(f"Pipeline error: {e}", exc_info=True)
            raise
            
        finally:
            # Clean up
            self.db_manager.close_connections()
            logger.info("Pipeline shut down")
