import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  Eye,
  Trash2,
  Search,
  Users,
  Calendar,
  TrendingUp,
  ExternalLink,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import api from '../services/api';
import toast from 'react-hot-toast';

interface SavedInfluencer {
  id: string;
  channel_id: string;
  channel_title: string;
  channel_description?: string;
  thumbnail_url?: string;
  subscriber_count: number;
  view_count: number;
  topics: string[];
  tags: string[];
  saved_at: string;
}

export const SavedInfluencers: React.FC = () => {
  const { user } = useAuth();
  const { theme: themeMode } = useThemeContext();
  const navigate = useNavigate();
  const [influencers, setInfluencers] = useState<SavedInfluencer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'Recently';
      }
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Recently';
    }
  };

  const fetchSavedInfluencers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.get('/saved-influencers/');
      setInfluencers(response.data.influencers || []);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch saved influencers');
      console.error('Error fetching saved influencers:', err);
    } finally {
      setLoading(false);
    }
  };

  const removeInfluencer = async (channelId: string) => {
    try {
      await api.delete(`/saved-influencers/${channelId}`);
      setInfluencers(prev => prev.filter(inf => inf.channel_id !== channelId));
      toast.success('Influencer removed from saved list');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to remove influencer');
      console.error('Error removing influencer:', err);
    }
  };

  const handleAnalyzeChannel = (channelId: string) => {
    navigate(`/brand/analyze-channel?channelId=${channelId}`);
  };

  useEffect(() => {
    fetchSavedInfluencers();
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background decoration */}
      <div
        className="absolute top-[10%] right-[5%] w-[40%] h-[60%] pointer-events-none z-0"
        style={{
          background: themeMode === 'dark'
            ? 'radial-gradient(circle, rgba(91, 141, 239, 0.08) 0%, rgba(91, 141, 239, 0) 70%)'
            : 'radial-gradient(circle, rgba(0, 98, 255, 0.04) 0%, rgba(0, 98, 255, 0) 70%)',
        }}
      />

      <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
        {/* Header Section */}
        <div className="mb-6 animate-[fadeIn_0.8s_ease-out]">
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/brand/dashboard')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-2">
            Saved Influencers
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl leading-relaxed animate-[fadeIn_0.8s_ease-out_0.2s_both]">
            Your curated list of{' '}
            <span
              className={
                themeMode === 'dark'
                  ? 'font-bold text-[#5B8DEF]'
                  : 'font-bold text-[#0062FF]'
              }
            >
              {influencers.length}
            </span>{' '}
            influencers ready for your campaigns.
          </p>
        </div>

        {/* Stats Cards */}
        {influencers.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card
              className="h-full transition-all duration-300 hover:-translate-y-1"
              style={{
                background: themeMode === 'dark'
                  ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                  : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                borderColor: themeMode === 'dark'
                  ? 'rgba(91, 141, 239, 0.15)'
                  : 'rgba(0, 98, 255, 0.08)',
              }}
            >
              <CardContent className="p-6 text-center">
                <Avatar
                  className="w-12 h-12 mx-auto mb-3"
                  style={{
                    background: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                  }}
                >
                  <AvatarFallback className="bg-transparent">
                    <Users className="w-5 h-5 text-white" />
                  </AvatarFallback>
                </Avatar>
                <h3 className="text-lg font-semibold mb-1">Total Influencers</h3>
                <p className="text-3xl font-bold text-green-500">{influencers.length}</p>
              </CardContent>
            </Card>

            <Card
              className="h-full transition-all duration-300 hover:-translate-y-1"
              style={{
                background: themeMode === 'dark'
                  ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                  : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                borderColor: themeMode === 'dark'
                  ? 'rgba(91, 141, 239, 0.15)'
                  : 'rgba(0, 98, 255, 0.08)',
              }}
            >
              <CardContent className="p-6 text-center">
                <Avatar
                  className="w-12 h-12 mx-auto mb-3"
                  style={{
                    background: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                  }}
                >
                  <AvatarFallback className="bg-transparent">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </AvatarFallback>
                </Avatar>
                <h3 className="text-lg font-semibold mb-1">Total Reach</h3>
                <p className="text-3xl font-bold text-purple-500">
                  {formatNumber(influencers.reduce((sum, inf) => sum + inf.subscriber_count, 0))}
                </p>
              </CardContent>
            </Card>

            <Card
              className="h-full transition-all duration-300 hover:-translate-y-1"
              style={{
                background: themeMode === 'dark'
                  ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                  : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                borderColor: themeMode === 'dark'
                  ? 'rgba(91, 141, 239, 0.15)'
                  : 'rgba(0, 98, 255, 0.08)',
              }}
            >
              <CardContent className="p-6 text-center">
                <Avatar
                  className="w-12 h-12 mx-auto mb-3"
                  style={{
                    background: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                  }}
                >
                  <AvatarFallback className="bg-transparent">
                    <Eye className="w-5 h-5 text-white" />
                  </AvatarFallback>
                </Avatar>
                <h3 className="text-lg font-semibold mb-1">Total Views</h3>
                <p className="text-3xl font-bold text-blue-500">
                  {formatNumber(influencers.reduce((sum, inf) => sum + inf.view_count, 0))}
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Influencers Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : error ? (
          <Card className="p-8 text-center">
            <div className="text-red-500 mb-4">
              <Search className="w-12 h-12 mx-auto mb-2" />
              <h3 className="text-lg font-semibold">Failed to Load</h3>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button onClick={fetchSavedInfluencers}>Try Again</Button>
          </Card>
        ) : influencers.length === 0 ? (
          <Card className="p-8 text-center">
            <div className="text-muted-foreground mb-4">
              <Heart className="w-12 h-12 mx-auto mb-2" />
              <h3 className="text-lg font-semibold">No Saved Influencers</h3>
              <p className="text-sm">Start exploring and save influencers you like!</p>
            </div>
            <Button onClick={() => navigate('/brand/search-influencer')}>
              Find Influencers
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {influencers.map((influencer) => (
              <Card
                key={influencer.id}
                className="transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: themeMode === 'dark'
                    ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                    : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                  borderColor: themeMode === 'dark'
                    ? 'rgba(91, 141, 239, 0.15)'
                    : 'rgba(0, 98, 255, 0.08)',
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <Avatar className="w-12 h-12 flex-shrink-0">
                      <AvatarFallback>
                        {influencer.thumbnail_url ? (
                          <img
                            src={influencer.thumbnail_url}
                            alt={influencer.channel_title}
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          <Users className="w-6 h-6" />
                        )}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm truncate mb-1">
                        {influencer.channel_title}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {influencer.channel_description || 'No description available'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center">
                      <p className="text-lg font-bold text-green-500">
                        {formatNumber(influencer.subscriber_count)}
                      </p>
                      <p className="text-xs text-muted-foreground">Subscribers</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-blue-500">
                        {formatNumber(influencer.view_count)}
                      </p>
                      <p className="text-xs text-muted-foreground">Views</p>
                    </div>
                  </div>

                  {influencer.topics.length > 0 && (
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-1">
                        {influencer.topics.slice(0, 3).map((topic, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {topic}
                          </Badge>
                        ))}
                        {influencer.topics.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{influencer.topics.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center text-xs text-muted-foreground mb-4">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>Saved {formatDate(influencer.saved_at)}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => handleAnalyzeChannel(influencer.channel_id)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Analyze
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => removeInfluencer(influencer.channel_id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
