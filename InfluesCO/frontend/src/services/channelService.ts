import { api } from './api';

export interface ChannelBasicDetails {
  channel_id: string;
  channel_name: string;
  description: string;
  picture: string;
  thumbnail_pictures: string[];
  subscriber_count: number;
  video_count: number;
  total_view_count: number;
  cluster_id: number;
  tier: string;
}

export interface PredictionData {
  date: string;
  predicted_subscriber_count: number;
  predicted_view_count: number;
}

export interface ChannelPredictions {
  subscriber_growth: PredictionData[];
  view_count_growth: PredictionData[];
  forecast_period_days: number;
  model_type: string;
  generated_at: string;
}

export interface TopicCategory {
  name: string;
  url: string;
}

export interface ChannelAnalysisResponse {
  basic_details: ChannelBasicDetails;
  predictions?: ChannelPredictions;
  topic_categories: TopicCategory[];
  branding_keywords: string[];
}

export interface LookalikeChannelItem {
  channel_id: string;
  channel_name: string;
  picture: string;
  subscriber_count: number;
  tier: string;
  description: string;
}

export interface LookalikeChannelsResponse {
  cluster_id: number;
  total_channels: number;
  channels: LookalikeChannelItem[];
}

export interface BasicChannelInfo {
  channel_id: string;
  title: string;
  subscriber_count: string;
  cluster_id: number;
  found_in_channels: boolean;
  found_in_summaries: boolean;
}

export interface AutocompleteResult {
  channel_id: string;
  title: string;
  subscriber_count: string;
  cluster_id?: number;
}

class ChannelService {
  /**
   * Get autocomplete suggestions for channel search
   */
  async getAutocompleteSuggestions(query: string, limit: number = 10): Promise<AutocompleteResult[]> {
    try {
      if (!query || query.trim().length === 0) {
        return [];
      }
      
      const response = await api.get(`/channels/autocomplete`, {
        params: {
          query: query.trim(),
          limit
        }
      });
      return response.data as AutocompleteResult[];
    } catch (error) {
      console.error('Error fetching autocomplete suggestions:', error);
      return [];
    }
  }

  /**
   * Analyze channel by name - single endpoint that searches and returns full analysis
   */
  async analyzeChannelByName(channelName: string): Promise<ChannelAnalysisResponse> {
    try {
      const response = await api.get(`/channels/analyze-by-name/${encodeURIComponent(channelName)}`);
      return response.data as ChannelAnalysisResponse;
    } catch (error) {
      console.error('Error analyzing channel by name:', error);
      throw error;
    }
  }

  /**
   * Search for a channel by name and get basic info (kept for fallback)
   */
  async searchChannelByName(channelName: string): Promise<BasicChannelInfo[]> {
    try {
      // For now, we'll use the basic endpoint with known channel IDs
      // In a real implementation, you might have a search endpoint
      const knownChannels = [
        'UCAwE7N-WJi9cqI0DfKOkKWw', // Pissu Kanna
        'UCYFn7BOOlmL21iNJ6q5IDfg', // Lochi
        'UCTcATaNqlaCF4zkZp29BJRQ', // Blok & Dino
        'UCfTCfcZwZ9U0jMO-6fVEYoQ', // Arogya
      ];

      const results: BasicChannelInfo[] = [];
      
      for (const channelId of knownChannels) {
        try {
          const response = await api.get(`/channels/${channelId}/basic`);
          const data = response.data as BasicChannelInfo;
          
          // Simple name matching
          if (data.title.toLowerCase().includes(channelName.toLowerCase())) {
            results.push(data);
          }
        } catch (error) {
          console.warn(`Failed to fetch data for channel ${channelId}:`, error);
        }
      }
      
      return results;
    } catch (error) {
      console.error('Error searching channels:', error);
      throw error;
    }
  }

  /**
   * Get complete channel analysis data
   */
  async getChannelAnalysis(channelId: string): Promise<ChannelAnalysisResponse> {
    try {
      const response = await api.get(`/channels/${channelId}/analysis`);
      return response.data as ChannelAnalysisResponse;
    } catch (error) {
      console.error('Error fetching channel analysis:', error);
      throw error;
    }
  }

  /**
   * Get lookalike channels
   */
  async getLookalikeChannels(clusterId: number): Promise<LookalikeChannelsResponse> {
    try {
      const url = `/channels/lookalike/${clusterId}`;
      const response = await api.get(url);
      return response.data as LookalikeChannelsResponse;
    } catch (error) {
      console.error('Error fetching lookalike channels:', error);
      throw error;
    }
  }

  /**
   * Get basic channel info by ID
   */
  async getBasicChannelInfo(channelId: string): Promise<BasicChannelInfo> {
    try {
      const response = await api.get(`/channels/${channelId}/basic`);
      return response.data as BasicChannelInfo;
    } catch (error) {
      console.error('Error fetching basic channel info:', error);
      throw error;
    }
  }

  /**
   * Extract channel ID from YouTube URL
   */
  extractChannelIdFromUrl(url: string): string | null {
    // Handle different YouTube URL formats
    const patterns = [
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/channel\/([a-zA-Z0-9_-]+)/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/c\/([a-zA-Z0-9_-]+)/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/user\/([a-zA-Z0-9_-]+)/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/@([a-zA-Z0-9_-]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }

    // If it's already a channel ID format
    if (/^UC[a-zA-Z0-9_-]{22}$/.test(url)) {
      return url;
    }

    return null;
  }

  /**
   * Format large numbers for display
   */
  formatNumber(num: number): string {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  }

  /**
   * Get tier color for badges
   */
  getTierColor(tier: string): string {
    switch (tier) {
      case 'Mega-Influencer':
        return '#FF4444'; // Red
      case 'Macro-Influencer':
        return '#FF9800'; // Orange
      case 'Mid-Tier Influencer':
        return '#2196F3'; // Blue
      case 'Micro-Influencer':
        return '#4CAF50'; // Green
      case 'Nano-Influencer':
        return '#9C27B0'; // Purple
      default:
        return '#757575'; // Grey
    }
  }
}

export const channelService = new ChannelService();