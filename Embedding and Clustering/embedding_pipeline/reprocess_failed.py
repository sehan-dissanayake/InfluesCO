"""
Script to reprocess specific failed channel IDs.
"""
import logging
import sys
from pathlib import Path

from config import Config
from pipeline import EmbeddingPipeline
from progress_tracker import ProgressTracker


def setup_logging(log_file: str = "reprocess.log"):
    """Set up logging configuration."""
    log_path = Path(log_file)
    log_path.parent.mkdir(exist_ok=True)
    
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        handlers=[
            logging.FileHandler(log_file),
            logging.StreamHandler(sys.stdout)
        ]
    )


def reprocess_channels(channel_ids: list[str]):
    """
    Reprocess specific channel IDs.
    
    Args:
        channel_ids: List of channel IDs to reprocess
    """
    logger = logging.getLogger(__name__)
    
    logger.info("="*60)
    logger.info("REPROCESSING FAILED CHANNELS")
    logger.info("="*60)
    logger.info(f"Channels to reprocess: {len(channel_ids)}")
    
    try:
        # Validate configuration
        logger.info("Validating configuration...")
        Config.validate()
        logger.info("Configuration validated successfully")
        
        # Initialize pipeline and progress tracker
        pipeline = EmbeddingPipeline()
        progress_tracker = ProgressTracker()
        
        # Setup database connections
        pipeline.setup()
        
        # Remove these channels from processed/failed lists so they can be reprocessed
        for channel_id in channel_ids:
            if channel_id in progress_tracker.processed_ids:
                progress_tracker.processed_ids.remove(channel_id)
                progress_tracker.stats['processed'] -= 1
                logger.info(f"Removed {channel_id} from processed list")
            
            if channel_id in progress_tracker.failed_ids:
                del progress_tracker.failed_ids[channel_id]
                progress_tracker.stats['failed'] -= 1
                logger.info(f"Removed {channel_id} from failed list")
        
        progress_tracker.save_progress()
        
        # Process the channels
        success_count = 0
        failed_count = 0
        
        logger.info("\nStarting reprocessing...")
        for i, channel_id in enumerate(channel_ids, 1):
            logger.info(f"\n[{i}/{len(channel_ids)}] Processing {channel_id}")
            
            try:
                if pipeline.process_channel(channel_id):
                    progress_tracker.mark_processed(channel_id)
                    success_count += 1
                    logger.info(f"✓ Successfully processed {channel_id}")
                else:
                    progress_tracker.mark_failed(channel_id, "Processing failed")
                    failed_count += 1
                    logger.error(f"✗ Failed to process {channel_id}")
                    
            except Exception as e:
                logger.error(f"✗ Error processing {channel_id}: {e}")
                progress_tracker.mark_failed(channel_id, str(e))
                failed_count += 1
        
        # Final summary
        logger.info(f"\n{'='*60}")
        logger.info("REPROCESSING COMPLETED")
        logger.info(f"{'='*60}")
        logger.info(f"Total channels: {len(channel_ids)}")
        logger.info(f"Successfully processed: {success_count}")
        logger.info(f"Failed: {failed_count}")
        logger.info(f"{'='*60}")
        
        if failed_count > 0:
            logger.warning(f"\n{failed_count} channels still failed. Check the logs for details.")
            logger.info("Failed IDs are stored in: processing_progress.json")
        
    except ValueError as e:
        logger.error(f"Configuration error: {e}")
        logger.error("\nPlease check your .env file and ensure all required variables are set:")
        logger.error("  - MONGO_URI")
        logger.error("  - POSTGRE_URI")
        logger.error("  - GROQ_API_KEY or GEMINI_API_KEY")
        sys.exit(1)
        
    except Exception as e:
        logger.error(f"Fatal error: {e}", exc_info=True)
        sys.exit(1)
        
    finally:
        # Clean up
        pipeline.db_manager.close_connections()
        logger.info("Connections closed")


if __name__ == "__main__":
    # Setup logging
    setup_logging()
    
    # List of failed channel IDs to reprocess
    failed_channel_ids = [
        "UCYqhfjSeX0MYID5t0BK-g_Q",
        "UCNkaSWWI88nlYBeH37C7MQg",
        "UCoKJJSJ4PDcr_Fn6iqFvcQg",
        "UCK4Jd-8G8QJIhTVhaVcF_yA",
        "UCFfLoo34R6z0hz-9pZtBuHQ",
        "UCxdy6oLQOmZh4aNBhzHLLJQ",
        "UCdGXFot-cUSfCFziXn_5yOA",
        "UCYCRHLVhFcpJw1VbCNoQ4IA",
        "UC59E17fki0gTGZt2jcoDt1A",
        "UCvXABW4JvZVUgupC1SEK9Hg",
        "UCizY5U-GpEdZXFsSbIUIogQ",
        "UCvnn7bguqhNwUTiKbkLo83A",
        "UCdTxUPS5-irJkGTRVNoiLlQ",
    ]
    
    reprocess_channels(failed_channel_ids)
