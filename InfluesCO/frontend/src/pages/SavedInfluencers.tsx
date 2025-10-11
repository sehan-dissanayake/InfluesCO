import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  Eye,
  Trash2,
  Search,
  Users,
  Calendar,
  TrendingUp,
  ArrowLeft,
  Filter,
  Grid3X3,
  List,
  Download,
  Check,
  X,
  ChevronDown,
  SortAsc,
  SortDesc,
  RefreshCw,
  RotateCcw,
  AlertCircle,
  Info,
  BarChart3,
  Target,
  Activity,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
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
  tier?: 'micro' | 'macro' | 'mega' | 'nano';
  engagement_rate?: number;
  avg_views?: number;
  last_video_date?: string;
  category?: string;
  language?: string;
  location?: string;
  verified?: boolean;
  monetization?: boolean;
  brand_safety_score?: number;
  content_quality_score?: number;
  audience_demographics?: {
    age_groups: Record<string, number>;
    gender_distribution: Record<string, number>;
    top_countries: Record<string, number>;
  };
}

type ViewMode = 'grid' | 'list';
type SortField = 'saved_at' | 'subscriber_count' | 'view_count' | 'engagement_rate' | 'channel_title';
type SortOrder = 'asc' | 'desc';
type FilterTier = 'all' | 'nano' | 'micro' | 'macro' | 'mega';
type FilterCategory = 'all' | 'tech' | 'lifestyle' | 'gaming' | 'education' | 'entertainment' | 'business' | 'health' | 'food' | 'travel' | 'fashion' | 'beauty' | 'sports' | 'music' | 'art' | 'science' | 'news' | 'comedy' | 'other';

export const SavedInfluencers: React.FC = () => {
  const navigate = useNavigate();
  
  // Core state
  const [influencers, setInfluencers] = useState<SavedInfluencer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  
  // View and layout state
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedInfluencers, setSelectedInfluencers] = useState<Set<string>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('saved_at');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [filterTier, setFilterTier] = useState<FilterTier>('all');
  const [filterCategory, setFilterCategory] = useState<FilterCategory>('all');
  const [showFilters, setShowFilters] = useState(false);
  
  // UI state
  const [showExportDialog, setShowExportDialog] = useState(false);

  // Utility functions
  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatRelativeTime = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
      
      if (diffInSeconds < 60) return 'Just now';
      if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
      if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
      if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
      if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)}mo ago`;
      return `${Math.floor(diffInSeconds / 31536000)}y ago`;
    } catch (error) {
      return 'Recently';
    }
  };

  const getTierColor = (tier?: string) => {
    switch (tier) {
      case 'nano': return 'text-purple-500 bg-purple-50 border-purple-200';
      case 'micro': return 'text-blue-500 bg-blue-50 border-blue-200';
      case 'macro': return 'text-green-500 bg-green-50 border-green-200';
      case 'mega': return 'text-orange-500 bg-orange-50 border-orange-200';
      default: return 'text-gray-500 bg-gray-50 border-gray-200';
    }
  };

  // Processed and filtered data
  const filteredInfluencers = useMemo(() => {
    let filtered = [...influencers];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(inf => 
        inf.channel_title.toLowerCase().includes(query) ||
        inf.channel_description?.toLowerCase().includes(query) ||
        inf.topics.some(topic => topic.toLowerCase().includes(query)) ||
        inf.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Tier filter
    if (filterTier !== 'all') {
      filtered = filtered.filter(inf => inf.tier === filterTier);
    }

    // Category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(inf => inf.category === filterCategory);
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortField) {
        case 'saved_at':
          aValue = new Date(a.saved_at).getTime();
          bValue = new Date(b.saved_at).getTime();
          break;
        case 'subscriber_count':
          aValue = a.subscriber_count;
          bValue = b.subscriber_count;
          break;
        case 'view_count':
          aValue = a.view_count;
          bValue = b.view_count;
          break;
        case 'engagement_rate':
          aValue = a.engagement_rate || 0;
          bValue = b.engagement_rate || 0;
          break;
        case 'channel_title':
          aValue = a.channel_title.toLowerCase();
          bValue = b.channel_title.toLowerCase();
          break;
        default:
          return 0;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [influencers, searchQuery, filterTier, filterCategory, sortField, sortOrder]);

  // Analytics data
  const analyticsData = useMemo(() => {
    const total = influencers.length;
    const totalReach = influencers.reduce((sum, inf) => sum + inf.subscriber_count, 0);
    const totalViews = influencers.reduce((sum, inf) => sum + inf.view_count, 0);
    const avgEngagement = influencers.reduce((sum, inf) => sum + (inf.engagement_rate || 0), 0) / total || 0;
    
    const tierDistribution = influencers.reduce((acc, inf) => {
      const tier = inf.tier || 'unknown';
      acc[tier] = (acc[tier] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const categoryDistribution = influencers.reduce((acc, inf) => {
      const category = inf.category || 'other';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      totalReach,
      totalViews,
      avgEngagement,
      tierDistribution,
      categoryDistribution,
    };
  }, [influencers]);

  // API functions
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

  const refreshData = async () => {
    setRefreshing(true);
    await fetchSavedInfluencers();
    setRefreshing(false);
  };

  const removeInfluencer = async (channelId: string) => {
    try {
      await api.delete(`/saved-influencers/${channelId}`);
      setInfluencers(prev => prev.filter(inf => inf.channel_id !== channelId));
      setSelectedInfluencers(prev => {
        const newSet = new Set(prev);
        newSet.delete(channelId);
        return newSet;
      });
      toast.success('Influencer removed from saved list');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to remove influencer');
      console.error('Error removing influencer:', err);
    }
  };

  const bulkRemoveInfluencers = async () => {
    try {
      const promises = Array.from(selectedInfluencers).map(channelId => 
        api.delete(`/saved-influencers/${channelId}`)
      );
      await Promise.all(promises);
      
      setInfluencers(prev => prev.filter(inf => !selectedInfluencers.has(inf.channel_id)));
      setSelectedInfluencers(new Set());
      setShowBulkActions(false);
      toast.success(`${selectedInfluencers.size} influencers removed`);
    } catch (err: any) {
      toast.error('Failed to remove selected influencers');
      console.error('Error bulk removing influencers:', err);
    }
  };

  const exportInfluencers = async (format: 'csv' | 'json') => {
    try {
      const dataToExport = filteredInfluencers.map(inf => ({
        channel_title: inf.channel_title,
        subscriber_count: inf.subscriber_count,
        view_count: inf.view_count,
        engagement_rate: inf.engagement_rate,
        tier: inf.tier,
        category: inf.category,
        topics: inf.topics.join(', '),
        saved_at: inf.saved_at,
      }));

      if (format === 'csv') {
        const csvContent = [
          Object.keys(dataToExport[0]).join(','),
          ...dataToExport.map(row => Object.values(row).join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `saved-influencers-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `saved-influencers-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
      
      toast.success(`Exported ${dataToExport.length} influencers as ${format.toUpperCase()}`);
    } catch (err: any) {
      toast.error('Failed to export influencers');
      console.error('Error exporting influencers:', err);
    }
  };

  // Action handlers
  const handleAnalyzeChannel = (channelId: string) => {
    navigate(`/brand/analyze-channel?channelId=${channelId}`);
  };

  const handleSelectInfluencer = (channelId: string) => {
    setSelectedInfluencers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(channelId)) {
        newSet.delete(channelId);
      } else {
        newSet.add(channelId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedInfluencers.size === filteredInfluencers.length) {
      setSelectedInfluencers(new Set());
    } else {
      setSelectedInfluencers(new Set(filteredInfluencers.map(inf => inf.channel_id)));
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey) {
        switch (e.key) {
          case 'f':
            e.preventDefault();
            document.getElementById('search-input')?.focus();
            break;
          case 'a':
            e.preventDefault();
            handleSelectAll();
            break;
          case 'r':
            e.preventDefault();
            refreshData();
            break;
          case 'g':
            e.preventDefault();
            setViewMode(viewMode === 'grid' ? 'list' : 'grid');
            break;
        }
      }
      
      if (e.key === 'Escape') {
        setShowExportDialog(false);
        setShowFilters(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [viewMode]);

  useEffect(() => {
    fetchSavedInfluencers();
  }, []);

  // Update bulk actions visibility
  useEffect(() => {
    setShowBulkActions(selectedInfluencers.size > 0);
  }, [selectedInfluencers]);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Sophisticated Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background/98 to-background/95" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.03),transparent_50%)]" />
      
      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-r from-emerald-500/5 to-cyan-500/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        {/* Premium Header Section */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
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
            
            {/* Header Actions */}
            <motion.div 
              className="flex items-center gap-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <Button
                variant="outline"
                size="sm"
                onClick={refreshData}
                disabled={refreshing}
                className="gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </motion.div>
          </div>

          <motion.h1 
            className="text-4xl md:text-5xl font-black mb-2 tracking-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <span className="block text-foreground">Saved Influencers</span>
            <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600">
              Collection Hub
            </span>
          </motion.h1>
          
          <motion.p 
            className="text-xl text-muted-foreground max-w-2xl leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Your curated collection of{' '}
            <span className="font-bold text-primary">
              {analyticsData.total}
            </span>{' '}
            influencers with{' '}
            <span className="font-bold text-primary">
              {formatNumber(analyticsData.totalReach)}
            </span>{' '}
            total reach across Sri Lankan creators.
          </motion.p>
        </motion.div>

        {/* Advanced Analytics Dashboard */}
        {influencers.length > 0 && (
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            {/* Total Influencers */}
            <Card className="group relative border border-primary/10 bg-card/80 backdrop-blur-xl overflow-hidden hover:shadow-2xl transition-all duration-500">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardContent className="relative p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30">
                    <Users className="w-6 h-6 text-blue-500" />
                  </div>
                  <Badge variant="outline" className="text-xs">
                    <Activity className="w-3 h-3 mr-1" />
                    Active
                  </Badge>
                </div>
                <h3 className="text-3xl font-black text-foreground mb-1">{analyticsData.total}</h3>
                <p className="text-sm text-muted-foreground">Saved Influencers</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+12% this month</span>
                </div>
              </CardContent>
            </Card>

            {/* Total Reach */}
            <Card className="group relative border border-primary/10 bg-card/80 backdrop-blur-xl overflow-hidden hover:shadow-2xl transition-all duration-500">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardContent className="relative p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30">
                    <TrendingUp className="w-6 h-6 text-purple-500" />
                  </div>
                  <Badge variant="outline" className="text-xs">
                    <Globe className="w-3 h-3 mr-1" />
                    Reach
                  </Badge>
                </div>
                <h3 className="text-3xl font-black text-foreground mb-1">{formatNumber(analyticsData.totalReach)}</h3>
                <p className="text-sm text-muted-foreground">Total Subscribers</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-purple-600">
                  <BarChart3 className="w-3 h-3" />
                  <span>Avg: {formatNumber(analyticsData.totalReach / analyticsData.total)} per creator</span>
                </div>
              </CardContent>
            </Card>

            {/* Total Views */}
            <Card className="group relative border border-primary/10 bg-card/80 backdrop-blur-xl overflow-hidden hover:shadow-2xl transition-all duration-500">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardContent className="relative p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30">
                    <Eye className="w-6 h-6 text-emerald-500" />
                  </div>
                  <Badge variant="outline" className="text-xs">
                    <Activity className="w-3 h-3 mr-1" />
                    Views
                  </Badge>
                </div>
                <h3 className="text-3xl font-black text-foreground mb-1">{formatNumber(analyticsData.totalViews)}</h3>
                <p className="text-sm text-muted-foreground">Total Views</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-emerald-600">
                  <Target className="w-3 h-3" />
                  <span>Avg: {formatNumber(analyticsData.totalViews / analyticsData.total)} per creator</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Advanced Search and Filter Bar */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <Card className="border border-primary/10 bg-card/80 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search Input */}
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="search-input"
                    placeholder="Search influencers, topics, or categories..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-3 border-primary/20 focus:border-primary/40"
                  />
                  {searchQuery && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  )}
                </div>

                {/* Filter Controls */}
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFilters(!showFilters)}
                    className="gap-2"
                  >
                    <Filter className="w-4 h-4" />
                    Filters
                    {showFilters && <ChevronDown className="w-4 h-4" />}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                    className="gap-2"
                  >
                    {viewMode === 'grid' ? <List className="w-4 h-4" /> : <Grid3X3 className="w-4 h-4" />}
                    {viewMode === 'grid' ? 'List' : 'Grid'}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowExportDialog(true)}
                    className="gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </Button>
                </div>
              </div>

              {/* Advanced Filters */}
              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mt-6 pt-6 border-t border-border/50"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Tier Filter */}
                      <div>
                        <Label className="text-sm font-medium mb-2 block">Tier</Label>
                        <div className="flex gap-2 flex-wrap">
                          {(['all', 'nano', 'micro', 'macro', 'mega'] as FilterTier[]).map((tier) => (
                            <Button
                              key={tier}
                              variant={filterTier === tier ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => setFilterTier(tier)}
                              className="text-xs capitalize"
                            >
                              {tier === 'all' ? 'All Tiers' : tier}
                            </Button>
                          ))}
                        </div>
                      </div>

                      {/* Category Filter */}
                      <div>
                        <Label className="text-sm font-medium mb-2 block">Category</Label>
                        <div className="flex gap-2 flex-wrap">
                          {(['all', 'tech', 'lifestyle', 'gaming', 'education', 'entertainment'] as FilterCategory[]).map((category) => (
                            <Button
                              key={category}
                              variant={filterCategory === category ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => setFilterCategory(category)}
                              className="text-xs capitalize"
                            >
                              {category === 'all' ? 'All Categories' : category}
                            </Button>
                          ))}
                        </div>
                      </div>

                      {/* Sort Options */}
                      <div>
                        <Label className="text-sm font-medium mb-2 block">Sort By</Label>
                        <div className="flex gap-2">
                          <Button
                            variant={sortField === 'saved_at' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => handleSort('saved_at')}
                            className="text-xs gap-1"
                          >
                            Date
                            {sortField === 'saved_at' && (sortOrder === 'asc' ? <SortAsc className="w-3 h-3" /> : <SortDesc className="w-3 h-3" />)}
                          </Button>
                          <Button
                            variant={sortField === 'subscriber_count' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => handleSort('subscriber_count')}
                            className="text-xs gap-1"
                          >
                            Subscribers
                            {sortField === 'subscriber_count' && (sortOrder === 'asc' ? <SortAsc className="w-3 h-3" /> : <SortDesc className="w-3 h-3" />)}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>

        {/* Bulk Actions Bar */}
        <AnimatePresence>
          {showBulkActions && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6"
            >
              <Card className="border border-primary/20 bg-primary/5 backdrop-blur-xl">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-primary" />
                        <span className="font-medium text-primary">
                          {selectedInfluencers.size} selected
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleSelectAll}
                        className="text-xs"
                      >
                        {selectedInfluencers.size === filteredInfluencers.length ? 'Deselect All' : 'Select All'}
                      </Button>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => exportInfluencers('csv')}
                        className="gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Export CSV
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => exportInfluencers('json')}
                        className="gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Export JSON
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={bulkRemoveInfluencers}
                        className="gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        Remove Selected
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Summary */}
        {filteredInfluencers.length !== influencers.length && (
          <motion.div 
            className="mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Info className="w-4 h-4" />
              <span>
                Showing {filteredInfluencers.length} of {influencers.length} influencers
                {searchQuery && ` matching "${searchQuery}"`}
                {filterTier !== 'all' && ` in ${filterTier} tier`}
                {filterCategory !== 'all' && ` in ${filterCategory} category`}
              </span>
            </div>
          </motion.div>
        )}

        {/* Main Content Area */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading your saved influencers...</p>
            </div>
          </div>
        ) : error ? (
          <Card className="p-8 text-center">
            <div className="text-red-500 mb-4">
              <AlertCircle className="w-12 h-12 mx-auto mb-2" />
              <h3 className="text-lg font-semibold">Failed to Load</h3>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button onClick={fetchSavedInfluencers} className="gap-2">
              <RotateCcw className="w-4 h-4" />
              Try Again
            </Button>
          </Card>
        ) : filteredInfluencers.length === 0 ? (
          <Card className="p-12 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
            >
              <div className="text-muted-foreground mb-6">
                <Heart className="w-16 h-16 mx-auto mb-4 text-primary/50" />
                <h3 className="text-2xl font-bold mb-2">No Saved Influencers</h3>
                <p className="text-lg max-w-md mx-auto leading-relaxed">
                  {influencers.length === 0 
                    ? "Start building your influencer collection by discovering and saving creators that match your brand."
                    : "No influencers match your current filters. Try adjusting your search criteria."
                  }
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  onClick={() => navigate('/brand/search-influencer')}
                  className="gap-2"
                  size="lg"
                >
                  <Search className="w-4 h-4" />
                  Find Influencers
                </Button>
                {influencers.length > 0 && (
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setSearchQuery('');
                      setFilterTier('all');
                      setFilterCategory('all');
                    }}
                    className="gap-2"
                    size="lg"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Clear Filters
                  </Button>
                )}
              </div>
            </motion.div>
          </Card>
        ) : (
          <motion.div 
            className={viewMode === 'grid' 
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              : "space-y-4"
            }
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            <AnimatePresence mode="popLayout">
              {filteredInfluencers.map((influencer, index) => (
                <motion.div
                  key={influencer.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  className={viewMode === 'grid' ? '' : 'w-full'}
                >
                  {viewMode === 'grid' ? (
                    <InfluencerGridCard 
                      influencer={influencer}
                      isSelected={selectedInfluencers.has(influencer.channel_id)}
                      onSelect={() => handleSelectInfluencer(influencer.channel_id)}
                      onAnalyze={() => handleAnalyzeChannel(influencer.channel_id)}
                      onRemove={() => removeInfluencer(influencer.channel_id)}
                      formatNumber={formatNumber}
                      formatRelativeTime={formatRelativeTime}
                      getTierColor={getTierColor}
                    />
                  ) : (
                    <InfluencerListCard 
                      influencer={influencer}
                      isSelected={selectedInfluencers.has(influencer.channel_id)}
                      onSelect={() => handleSelectInfluencer(influencer.channel_id)}
                      onAnalyze={() => handleAnalyzeChannel(influencer.channel_id)}
                      onRemove={() => removeInfluencer(influencer.channel_id)}
                      formatNumber={formatNumber}
                      formatRelativeTime={formatRelativeTime}
                      getTierColor={getTierColor}
                    />
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Export Dialog */}
        <AnimatePresence>
          {showExportDialog && (
            <ExportDialog
              onClose={() => setShowExportDialog(false)}
              onExport={exportInfluencers}
              selectedCount={selectedInfluencers.size}
              totalCount={filteredInfluencers.length}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// Component definitions
interface InfluencerGridCardProps {
  influencer: SavedInfluencer;
  isSelected: boolean;
  onSelect: () => void;
  onAnalyze: () => void;
  onRemove: () => void;
  formatNumber: (num: number) => string;
  formatRelativeTime: (dateString: string) => string;
  getTierColor: (tier?: string) => string;
}

const InfluencerGridCard: React.FC<InfluencerGridCardProps> = ({
  influencer,
  isSelected,
  onSelect,
  onAnalyze,
  onRemove,
  formatNumber,
  formatRelativeTime,
  getTierColor,
}) => {
  return (
    <Card className="group relative border border-primary/10 bg-card/80 backdrop-blur-xl overflow-hidden hover:shadow-2xl transition-all duration-500 h-[480px] flex flex-col">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Selection Checkbox */}
      <div className="absolute top-3 left-3 z-10">
        <Button
          variant="ghost"
          size="sm"
          onClick={onSelect}
          className={`h-6 w-6 p-0 rounded-full ${
            isSelected 
              ? 'bg-primary text-primary-foreground' 
              : 'bg-background/80 backdrop-blur-sm border border-border/50'
          }`}
        >
          {isSelected && <Check className="w-3 h-3" />}
        </Button>
      </div>

      <CardContent className="relative p-6 flex flex-col h-full">
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          <Avatar className="w-12 h-12 flex-shrink-0 border-2 border-primary/20">
            <AvatarImage src={influencer.thumbnail_url} alt={influencer.channel_title} />
            <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10">
              <Users className="w-6 h-6 text-primary" />
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
                {influencer.channel_title}
              </h3>
              {influencer.verified && (
                <Badge variant="outline" className="text-xs px-1 py-0">
                  <Check className="w-2 h-2 mr-1" />
                  Verified
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2 h-[2.5rem] overflow-hidden">
              {influencer.channel_description || 'No description available'}
            </p>
          </div>
        </div>

        {/* Tier Badge */}
        <div className="mb-4 h-6">
          {influencer.tier ? (
            <Badge variant="outline" className={`text-xs ${getTierColor(influencer.tier)}`}>
              {influencer.tier}
            </Badge>
          ) : null}
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center p-3 rounded-lg bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20">
            <p className="text-lg font-bold text-green-600">
              {formatNumber(influencer.subscriber_count)}
            </p>
            <p className="text-xs text-muted-foreground">Subscribers</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
            <p className="text-lg font-bold text-blue-600">
              {formatNumber(influencer.view_count)}
            </p>
            <p className="text-xs text-muted-foreground">Views</p>
          </div>
        </div>

        {/* Engagement Rate */}
        <div className="mb-4 h-16">
          {influencer.engagement_rate ? (
            <div className="p-3 rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 h-full">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-purple-600">Engagement Rate</span>
                <span className="text-sm font-bold text-purple-600">{influencer.engagement_rate.toFixed(1)}%</span>
              </div>
              <Progress value={influencer.engagement_rate} className="h-1" />
            </div>
          ) : null}
        </div>

        {/* Topics */}
        <div className="mb-4 h-20 overflow-hidden">
          {influencer.topics.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {influencer.topics.slice(0, 4).map((topic, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {topic}
                </Badge>
              ))}
              {influencer.topics.length > 4 && (
                <Badge variant="outline" className="text-xs">
                  +{influencer.topics.length - 4}
                </Badge>
              )}
            </div>
          ) : null}
        </div>

        {/* Saved Date */}
        <div className="flex items-center text-xs text-muted-foreground mb-4 h-5">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>Saved {formatRelativeTime(influencer.saved_at)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-auto">
          <Button
            size="sm"
            className="flex-1 gap-2"
            onClick={onAnalyze}
          >
            <Eye className="w-4 h-4" />
            Analyze
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={onRemove}
            className="text-red-500 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

interface InfluencerListCardProps {
  influencer: SavedInfluencer;
  isSelected: boolean;
  onSelect: () => void;
  onAnalyze: () => void;
  onRemove: () => void;
  formatNumber: (num: number) => string;
  formatRelativeTime: (dateString: string) => string;
  getTierColor: (tier?: string) => string;
}

const InfluencerListCard: React.FC<InfluencerListCardProps> = ({
  influencer,
  isSelected,
  onSelect,
  onAnalyze,
  onRemove,
  formatNumber,
  formatRelativeTime,
  getTierColor,
}) => {
  return (
    <Card className="group relative border border-primary/10 bg-card/80 backdrop-blur-xl overflow-hidden hover:shadow-lg transition-all duration-300">
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <CardContent className="relative p-4">
        <div className="flex items-center gap-4">
          {/* Selection Checkbox */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onSelect}
            className={`h-6 w-6 p-0 rounded-full ${
              isSelected 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-background/80 backdrop-blur-sm border border-border/50'
            }`}
          >
            {isSelected && <Check className="w-3 h-3" />}
          </Button>

          {/* Avatar */}
          <Avatar className="w-10 h-10 flex-shrink-0 border border-primary/20">
            <AvatarImage src={influencer.thumbnail_url} alt={influencer.channel_title} />
            <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10">
              <Users className="w-5 h-5 text-primary" />
            </AvatarFallback>
          </Avatar>

          {/* Main Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
                {influencer.channel_title}
              </h3>
              {influencer.verified && (
                <Badge variant="outline" className="text-xs px-1 py-0">
                  <Check className="w-2 h-2 mr-1" />
                  Verified
                </Badge>
              )}
              {influencer.tier && (
                <Badge variant="outline" className={`text-xs ${getTierColor(influencer.tier)}`}>
                  {influencer.tier}
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {influencer.channel_description || 'No description available'}
            </p>
          </div>

          {/* Metrics */}
          <div className="flex items-center gap-6 text-sm">
            <div className="text-center">
              <p className="font-bold text-green-600">{formatNumber(influencer.subscriber_count)}</p>
              <p className="text-xs text-muted-foreground">Subscribers</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-blue-600">{formatNumber(influencer.view_count)}</p>
              <p className="text-xs text-muted-foreground">Views</p>
            </div>
            {influencer.engagement_rate && (
              <div className="text-center">
                <p className="font-bold text-purple-600">{influencer.engagement_rate.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground">Engagement</p>
              </div>
            )}
            <div className="text-center">
              <p className="text-xs text-muted-foreground">{formatRelativeTime(influencer.saved_at)}</p>
              <p className="text-xs text-muted-foreground">Saved</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={onAnalyze}
              className="gap-2"
            >
              <Eye className="w-4 h-4" />
              Analyze
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={onRemove}
              className="text-red-500 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};


interface ExportDialogProps {
  onClose: () => void;
  onExport: (format: 'csv' | 'json') => void;
  selectedCount: number;
  totalCount: number;
}

const ExportDialog: React.FC<ExportDialogProps> = ({
  onClose,
  onExport,
  selectedCount,
  totalCount,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 bg-white dark:bg-gray-900">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30">
              <Download className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">Export Influencers</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {selectedCount > 0 
                  ? `Export ${selectedCount} selected influencers`
                  : `Export all ${totalCount} influencers`
                }
              </p>
            </div>
          </div>
          
          <div className="space-y-3">
            <Button
              className="w-full justify-start gap-3 bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => {
                onExport('csv');
                onClose();
              }}
            >
              <Download className="w-4 h-4" />
              Export as CSV
              <Badge variant="outline" className="ml-auto text-xs bg-white/20 text-white border-white/30">Spreadsheet</Badge>
            </Button>
            
            <Button
              variant="outline"
              className="w-full justify-start gap-3 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
              onClick={() => {
                onExport('json');
                onClose();
              }}
            >
              <Download className="w-4 h-4" />
              Export as JSON
              <Badge variant="outline" className="ml-auto text-xs">API Data</Badge>
            </Button>
          </div>
          
          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button variant="ghost" onClick={onClose} className="w-full text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
              Cancel
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
