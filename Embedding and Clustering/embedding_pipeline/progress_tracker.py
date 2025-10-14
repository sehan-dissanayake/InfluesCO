"""
Progress tracking for resumable processing.
"""
import json
import logging
from typing import Set, Dict, Any
from pathlib import Path
from config import Config

logger = logging.getLogger(__name__)


class ProgressTracker:
    """Tracks processing progress to enable resume functionality."""
    
    def __init__(self, progress_file: str = None):
        """
        Initialize progress tracker.
        
        Args:
            progress_file: Path to progress file (defaults to Config.PROGRESS_FILE)
        """
        self.progress_file = Path(progress_file or Config.PROGRESS_FILE)
        self.processed_ids: Set[str] = set()
        self.failed_ids: Dict[str, str] = {}
        self.stats = {
            'total_channels': 0,
            'processed': 0,
            'failed': 0,
            'skipped': 0
        }
        self.load_progress()
    
    def load_progress(self):
        """Load progress from file if it exists."""
        if self.progress_file.exists():
            try:
                with open(self.progress_file, 'r') as f:
                    data = json.load(f)
                    self.processed_ids = set(data.get('processed_ids', []))
                    self.failed_ids = data.get('failed_ids', {})
                    self.stats = data.get('stats', self.stats)
                    logger.info(f"Loaded progress: {len(self.processed_ids)} processed, {len(self.failed_ids)} failed")
            except Exception as e:
                logger.warning(f"Failed to load progress file: {e}. Starting fresh.")
        else:
            logger.info("No existing progress file found. Starting fresh.")
    
    def save_progress(self):
        """Save current progress to file."""
        try:
            data = {
                'processed_ids': list(self.processed_ids),
                'failed_ids': self.failed_ids,
                'stats': self.stats
            }
            with open(self.progress_file, 'w') as f:
                json.dump(data, f, indent=2)
            logger.debug("Progress saved")
        except Exception as e:
            logger.error(f"Failed to save progress: {e}")
    
    def is_processed(self, channel_id: str) -> bool:
        """Check if a channel has been processed."""
        return channel_id in self.processed_ids
    
    def mark_processed(self, channel_id: str):
        """Mark a channel as processed."""
        self.processed_ids.add(channel_id)
        self.stats['processed'] += 1
        self.save_progress()
    
    def mark_failed(self, channel_id: str, error: str):
        """Mark a channel as failed."""
        self.failed_ids[channel_id] = error
        self.stats['failed'] += 1
        self.save_progress()
    
    def mark_skipped(self):
        """Increment skipped counter."""
        self.stats['skipped'] += 1
    
    def set_total(self, total: int):
        """Set total number of channels."""
        self.stats['total_channels'] = total
        self.save_progress()
    
    def get_progress_percentage(self) -> float:
        """Get progress as percentage."""
        if self.stats['total_channels'] == 0:
            return 0.0
        return (self.stats['processed'] / self.stats['total_channels']) * 100
    
    def get_summary(self) -> Dict[str, Any]:
        """Get summary of progress."""
        return {
            'total': self.stats['total_channels'],
            'processed': self.stats['processed'],
            'failed': self.stats['failed'],
            'skipped': self.stats['skipped'],
            'remaining': self.stats['total_channels'] - self.stats['processed'] - self.stats['failed'] - self.stats['skipped'],
            'percentage': self.get_progress_percentage()
        }
    
    def reset(self):
        """Reset all progress."""
        self.processed_ids.clear()
        self.failed_ids.clear()
        self.stats = {
            'total_channels': 0,
            'processed': 0,
            'failed': 0,
            'skipped': 0
        }
        if self.progress_file.exists():
            self.progress_file.unlink()
        logger.info("Progress reset")
