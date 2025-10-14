"""
Main entry point for the embedding pipeline.
"""
import logging
import sys
import argparse
from pathlib import Path

from config import Config
from pipeline import EmbeddingPipeline


def setup_logging(log_file: str = "pipeline.log"):
    """Set up logging configuration."""
    # Create logs directory if it doesn't exist
    log_path = Path(log_file)
    log_path.parent.mkdir(exist_ok=True)
    
    # Configure logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        handlers=[
            logging.FileHandler(log_file),
            logging.StreamHandler(sys.stdout)
        ]
    )


def main():
    """Main function."""
    # Parse command line arguments
    parser = argparse.ArgumentParser(description='Channel Embedding Pipeline')
    parser.add_argument(
        '--reset',
        action='store_true',
        help='Reset progress and start from scratch'
    )
    parser.add_argument(
        '--log-file',
        type=str,
        default='pipeline.log',
        help='Path to log file (default: pipeline.log)'
    )
    
    args = parser.parse_args()
    
    # Setup logging
    setup_logging(args.log_file)
    logger = logging.getLogger(__name__)
    
    logger.info("="*60)
    logger.info("CHANNEL EMBEDDING PIPELINE")
    logger.info("="*60)
    
    try:
        # Validate configuration
        logger.info("Validating configuration...")
        Config.validate()
        logger.info("Configuration validated successfully")
        
        # Create and run pipeline
        pipeline = EmbeddingPipeline()
        pipeline.run(reset_progress=args.reset)
        
        logger.info("\nPipeline execution completed successfully!")
        logger.info("You can now update your backend to use the new table: channel_embeddings_v6")
        
    except ValueError as e:
        logger.error(f"Configuration error: {e}")
        logger.error("\nPlease check your .env file and ensure all required variables are set:")
        logger.error("  - MONGO_URI")
        logger.error("  - POSTGRE_URI")
        logger.error("  - GROQ_API_KEY")
        sys.exit(1)
        
    except KeyboardInterrupt:
        logger.info("\n\nPipeline interrupted by user")
        logger.info("Progress has been saved. Run the script again to resume.")
        sys.exit(0)
        
    except Exception as e:
        logger.error(f"Fatal error: {e}", exc_info=True)
        sys.exit(1)


if __name__ == "__main__":
    main()
