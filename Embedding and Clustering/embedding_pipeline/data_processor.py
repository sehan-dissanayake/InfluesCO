"""
Data processing utilities for cleaning and formatting channel data.
"""
import re
import html
from typing import Dict, Any, List


class DataProcessor:
    """Processes and cleans YouTube channel data."""
    
    @staticmethod
    def clean_text(text: str) -> str:
        """
        Cleans and normalizes text content while preserving Unicode characters.
        """
        if not text or not isinstance(text, str):
            return ""

        # HTML decode
        text = html.unescape(text)

        # Remove URLs and email addresses
        text = re.sub(r'http[s]?://\S+', '', text)
        text = re.sub(r'\S+@\S+', '', text)

        # Remove excessive punctuation
        text = re.sub(r'[!]{2,}', '!', text)
        text = re.sub(r'[?]{2,}', '?', text)
        text = re.sub(r'[.]{3,}', '...', text)

        # Comprehensive emoji removal pattern
        emoji_pattern = re.compile("["
                                   u"\U0001F600-\U0001F64F"
                                   u"\U0001F300-\U0001F5FF"
                                   u"\U0001F680-\U0001F6FF"
                                   u"\U0001F1E0-\U0001F1FF"
                                   u"\U00002702-\U000027B0"
                                   u"\U000024C2-\U0001F251"
                                   u"\U0001F900-\U0001F9FF"
                                   u"\U0001FA70-\U0001FAFF"
                                   u"\U00002600-\U000026FF"
                                   u"\U00002700-\U000027BF"
                                   "]+", flags=re.UNICODE)
        text = emoji_pattern.sub(r'', text)

        # Remove specific unwanted characters
        text = re.sub(r'[<>{}[\]\\|`~^]', '', text)

        # Remove excessive whitespace and newlines, then strip
        text = re.sub(r'\s+', ' ', text).strip()

        return text

    @staticmethod
    def format_channel_data_for_llm(doc: Dict[str, Any]) -> str:
        """
        Formats channel data into a structured text for LLM processing.
        
        Args:
            doc: MongoDB document containing channel data
            
        Returns:
            Formatted string with channel information
        """
        data = doc.get('data', {})
        info = data.get('channel_info', {})
        snippet = info.get('snippet', {})
        branding = info.get('brandingSettings', {}).get('channel', {})
        topics_raw = info.get('topicDetails', {}).get('topicCategories', [])
        stats = info.get('statistics', {})
        
        # Build structured data string
        parts = []
        
        # Channel basic info
        channel_title = DataProcessor.clean_text(snippet.get('title', ''))
        if channel_title:
            parts.append(f"Channel Title: {channel_title}")
        
        # Description
        desc = snippet.get('description') or branding.get('description') or ""
        if desc:
            parts.append(f"Channel Description: {DataProcessor.clean_text(desc)}")
        
        # Keywords
        if branding.get('keywords'):
            parts.append(f"Channel Keywords: {DataProcessor.clean_text(branding['keywords'])}")
        
        # Topics
        simplified_topics = [t.split('/')[-1].replace('_', ' ') for t in topics_raw]
        if simplified_topics:
            parts.append(f"Topics: {', '.join(simplified_topics)}")
        
        # Statistics
        def safe_int(x):
            try:
                return int(str(x).replace(',', ''))
            except:
                return 0
        
        subs = safe_int(stats.get('subscriberCount', 0))
        views = safe_int(stats.get('viewCount', 0))
        vids = safe_int(stats.get('videoCount', 0))
        
        parts.append(f"Statistics: {subs:,} subscribers, {views:,} total views, {vids} videos")
        
        # Recent videos (top 5)
        videos = data.get('recent_videos', [])[:5]
        if videos:
            video_parts = []
            for idx, v in enumerate(videos, 1):
                vsnippet = v.get('snippet', {})
                vtitle = DataProcessor.clean_text(vsnippet.get('title', ''))
                vdesc = DataProcessor.clean_text(vsnippet.get('description', ''))[:200]  # Limit description
                vtags = vsnippet.get('tags', [])[:5]  # Top 5 tags
                
                video_info = f"Video {idx}: {vtitle}"
                if vdesc:
                    video_info += f" - {vdesc}"
                if vtags:
                    video_info += f" [Tags: {', '.join(vtags)}]"
                
                video_parts.append(video_info)
            
            parts.append("Recent Videos:\n" + "\n".join(video_parts))
        
        return "\n\n".join(parts)
    
    @staticmethod
    def extract_numeric_features(doc: Dict[str, Any]) -> Dict[str, float]:
        """
        Extracts numeric features from channel data.
        
        Args:
            doc: MongoDB document containing channel data
            
        Returns:
            Dictionary with numeric features
        """
        data = doc.get('data', {})
        stats = data.get('channel_info', {}).get('statistics', {})
        
        def parse_num(x):
            try:
                return float(str(x).replace(',', ''))
            except:
                return 0.0
        
        return {
            "subscriber_count": parse_num(stats.get('subscriberCount')),
            "view_count": parse_num(stats.get('viewCount')),
            "video_count": parse_num(stats.get('videoCount'))
        }
    
    @staticmethod
    def extract_metadata(doc: Dict[str, Any]) -> Dict[str, Any]:
        """
        Extracts metadata from channel document.
        
        Args:
            doc: MongoDB document containing channel data
            
        Returns:
            Dictionary with channel metadata
        """
        data = doc.get('data', {})
        info = data.get('channel_info', {})
        snippet = info.get('snippet', {})
        branding = info.get('brandingSettings', {}).get('channel', {})
        topics_raw = info.get('topicDetails', {}).get('topicCategories', [])
        
        # Extract video IDs
        videos = data.get('recent_videos', [])[:3]
        video_ids = [v.get('id') for v in videos if v.get('id')]
        
        # Simplify topics
        simplified_topics = [t.split('/')[-1].replace('_', ' ') for t in topics_raw]
        
        # Extract tags
        tags = branding.get('keywords', '').split() if branding.get('keywords') else []
        
        return {
            "channel_title": DataProcessor.clean_text(snippet.get('title', '')),
            "channel_description": DataProcessor.clean_text(
                snippet.get('description') or branding.get('description') or ''
            ),
            "topic_categories": simplified_topics,
            "tags": tags,
            "videos_analyzed": video_ids
        }
