import { useState, useEffect } from 'react';
import api from '../services/api';

export interface Activity {
  id: string;
  type: string;
  title: string;
  description: string;
  timestamp: string;
  icon: string;
  metadata?: Record<string, any>;
}

export interface Search {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
  results_count: number;
  total_reach: number;
  strategy: string;
  top_k: number;
}

export interface DashboardStats {
  active_campaigns: number;
  total_campaigns: number;
  saved_influencers: number;
  total_reach: number;
  recent_activities: Activity[];
  searches: Search[];
  stats_summary: {
    average_subscribers_per_influencer: number;
    searches_this_month: number;
    most_used_strategy: string;
    last_activity: Activity | null;
  };
}

export interface UseDashboardStatsReturn {
  stats: DashboardStats | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useDashboardStats = (): UseDashboardStatsReturn => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.get('/dashboard/stats');
      
      // Provide default values in case API returns incomplete data
      const data = response.data || {};
      setStats({
        active_campaigns: data.active_campaigns || 0,
        total_campaigns: data.total_campaigns || 0,
        saved_influencers: data.saved_influencers || 0,
        total_reach: data.total_reach || 0,
        recent_activities: data.recent_activities || [],
        searches: data.campaigns || [], // Map campaigns to searches
        stats_summary: {
          average_subscribers_per_influencer: data.stats_summary?.average_subscribers_per_influencer || 0,
          searches_this_month: data.stats_summary?.campaigns_this_month || 0,
          most_used_strategy: data.stats_summary?.most_used_strategy || 'smoothed',
          last_activity: data.stats_summary?.last_activity || null,
        }
      });
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch dashboard stats');
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return {
    stats,
    loading,
    error,
    refetch: fetchStats,
  };
};
