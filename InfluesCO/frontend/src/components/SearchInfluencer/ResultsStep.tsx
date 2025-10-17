import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye,
  Users,
  Hash,
  RefreshCw,
  BarChart3,
  Loader2,
  Heart,
  CheckCircle2,
  ChevronDown,
  Filter,
  Download,
  Sparkles,
  Award,
  Target,
  Zap,
  ExternalLink,
  Info,
  Search,
  X,
  Mail,
  User,
  Users2,
  Crown,
  ChevronRight,
} from 'lucide-react';
import { useThemeContext } from '../../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

type Item = {
  channel_id: string;
  title: string;
  description: string;
  similarity: number;
  subscriber_count: number;
  view_count: number;
  topics?: string[];
  tags?: string[];
  thumbnail_url?: string;
};

type InfluencerTier = 'Nano-Influencer' | 'Micro-Influencer' | 'Mid-Tier Influencer' | 'Macro-Influencer' | 'Mega-Influencer';

interface TierConfig {
  id: InfluencerTier;
  min: number;
  max: number;
  label: string;
  description: string;
  icon: React.ElementType;
  gradient: string;
  iconGradient: string;
  borderColor: string;
}

interface ResultsStepProps {
  items: Item[];
  expandedItems: Set<string>;
  savedInfluencers: Set<string>;
  savingInfluencer: string | null;
  autoSaving: boolean;
  lastSavedSearchId: string | null;
  onToggleExpanded: (channelId: string) => void;
  onSaveInfluencer: (item: Item) => void;
  onRemoveInfluencer: (item: Item) => void;
  onChannelAnalysis: (channelId: string) => void;
  onResetSearch: () => void;
}

type SortOption = 'relevance' | 'subscribers' | 'views';

export const ResultsStep: React.FC<ResultsStepProps> = ({
  items,
  expandedItems,
  savedInfluencers,
  savingInfluencer,
  autoSaving,
  lastSavedSearchId,
  onToggleExpanded,
  onSaveInfluencer,
  onRemoveInfluencer,
  onChannelAnalysis,
  onResetSearch,
}) => {
  const { theme: themeMode } = useThemeContext();
  
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [expandedTiers, setExpandedTiers] = useState<Set<InfluencerTier>>(new Set(['Mega-Influencer', 'Macro-Influencer', 'Mid-Tier Influencer', 'Micro-Influencer', 'Nano-Influencer']));

  // Tier definitions - Ordered from highest to lowest
  const tierConfigs: TierConfig[] = [
    { 
      id: 'Mega-Influencer', 
      min: 1000000, 
      max: Infinity, 
      label: '1M+ Subscribers', 
      description: 'Celebrity-level creators with viral potential',
      icon: Zap,
      gradient: 'from-red-500/20 to-rose-500/20',
      iconGradient: 'from-red-500 to-rose-500',
      borderColor: 'border-red-500/30',
    },
    { 
      id: 'Macro-Influencer', 
      min: 500000, 
      max: 999999, 
      label: '500K-1M Subscribers', 
      description: 'Major influencers with massive impact',
      icon: Crown,
      gradient: 'from-yellow-500/20 to-orange-500/20',
      iconGradient: 'from-yellow-500 to-orange-500',
      borderColor: 'border-yellow-500/30',
    },
    { 
      id: 'Mid-Tier Influencer', 
      min: 50000, 
      max: 499999, 
      label: '50K-500K Subscribers', 
      description: 'Established creators with broad reach',
      icon: Users2,
      gradient: 'from-emerald-500/20 to-teal-500/20',
      iconGradient: 'from-emerald-500 to-teal-500',
      borderColor: 'border-emerald-500/30',
    },
    { 
      id: 'Micro-Influencer', 
      min: 1000, 
      max: 49999, 
      label: '1K-50K Subscribers', 
      description: 'Perfect balance of reach and engagement',
      icon: Users,
      gradient: 'from-purple-500/20 to-pink-500/20',
      iconGradient: 'from-purple-500 to-pink-500',
      borderColor: 'border-purple-500/30',
    },
    { 
      id: 'Nano-Influencer', 
      min: 0, 
      max: 999, 
      label: '1-999 Subscribers', 
      description: 'Niche, authentic engagement',
      icon: User,
      gradient: 'from-blue-500/20 to-cyan-500/20',
      iconGradient: 'from-blue-500 to-cyan-500',
      borderColor: 'border-blue-500/30',
    },
  ];

  // Function to categorize a channel by tier
  const getTierForChannel = (subscriberCount: number): InfluencerTier => {
    for (const tier of tierConfigs) {
      if (subscriberCount >= tier.min && subscriberCount <= tier.max) {
        return tier.id;
      }
    }
    return 'Micro-Influencer'; // Default fallback
  };

  // Extract all unique topics
  const allTopics = useMemo(() => {
    const topics = new Set<string>();
    items.forEach(item => {
      item.topics?.forEach(topic => topics.add(topic));
    });
    return Array.from(topics);
  }, [items]);

  // Filter and sort items
  const filteredAndSortedItems = useMemo(() => {
    let filtered = [...items];

    // Search filter
    if (searchFilter) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
        item.description.toLowerCase().includes(searchFilter.toLowerCase())
      );
    }

    // Topic filter
    if (selectedTopics.size > 0) {
      filtered = filtered.filter(item =>
        item.topics?.some(topic => selectedTopics.has(topic))
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'relevance':
          return b.similarity - a.similarity;
        case 'subscribers':
          return b.subscriber_count - a.subscriber_count;
        case 'views':
          return b.view_count - a.view_count;
        default:
          return 0;
      }
    });

    return filtered;
  }, [items, searchFilter, selectedTopics, sortBy]);

  // Group items by tier
  const itemsByTier = useMemo(() => {
    const grouped = new Map<InfluencerTier, Item[]>();
    
    // Initialize all tiers
    tierConfigs.forEach(tier => {
      grouped.set(tier.id, []);
    });

    // Categorize each item
    filteredAndSortedItems.forEach(item => {
      const tier = getTierForChannel(item.subscriber_count);
      grouped.get(tier)?.push(item);
    });

    return grouped;
  }, [filteredAndSortedItems]);

  const toggleTier = (tierId: InfluencerTier) => {
    setExpandedTiers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(tierId)) {
        newSet.delete(tierId);
      } else {
        newSet.add(tierId);
      }
      return newSet;
    });
  };

  const toggleTopic = (topic: string) => {
    setSelectedTopics(prev => {
      const newSet = new Set(prev);
      if (newSet.has(topic)) {
        newSet.delete(topic);
      } else {
        newSet.add(topic);
      }
      return newSet;
    });
  };

  const clearAllFilters = () => {
    setSearchFilter('');
    setSelectedTopics(new Set());
    setSortBy('relevance');
  };

  return (
    <>
      {/* Premium Header */}
      <motion.div 
        className="mb-8"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mb-3"
            >
              <Badge 
                variant="outline" 
                className="px-4 py-1.5 text-sm font-medium border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Search Complete
              </Badge>
            </motion.div>
            <h2 className="text-3xl md:text-4xl font-black mb-2 tracking-tight text-foreground">
              Recommended Influencers
            </h2>
            <p className="text-lg text-muted-foreground flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              {filteredAndSortedItems.length} perfect matches found for your brand
              {filteredAndSortedItems.length !== items.length && (
                <span className="text-sm">({items.length} total)</span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {autoSaving ? (
              <Badge variant="outline" className="border-green-500/30 text-green-600 dark:text-green-400">
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                Auto-saving...
              </Badge>
            ) : lastSavedSearchId ? (
              <Badge variant="outline" className="border-green-500/30 text-green-600 dark:text-green-400">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Auto-saved
              </Badge>
            ) : null}

            <Button
              variant="outline"
              onClick={onResetSearch}
              className="rounded-xl border-2 transition-all hover:-translate-y-0.5 hover:shadow-md group"
            >
              <RefreshCw className="w-4 h-4 mr-2 group-hover:rotate-180 transition-transform duration-500" />
              New Search
            </Button>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by channel name or description..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="pl-10 pr-10 rounded-xl border-2"
              />
              {searchFilter && (
                <button
                  onClick={() => setSearchFilter('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full hover:bg-muted transition-colors"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="flex gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-4 py-2 rounded-xl border-2 border-border bg-background text-foreground font-medium cursor-pointer hover:border-primary/50 transition-colors"
              >
                <option value="relevance">🎯 Sort by Relevance</option>
                <option value="subscribers">👥 Sort by Subscribers</option>
                <option value="views">👁️ Sort by Views</option>
              </select>

              <Button
                variant={showFilters ? "default" : "outline"}
                onClick={() => setShowFilters(!showFilters)}
                className="rounded-xl border-2"
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
                {selectedTopics.size > 0 && (
                  <Badge className="ml-2 bg-primary-foreground text-primary">
                    {selectedTopics.size}
                  </Badge>
                )}
              </Button>
            </div>
          </div>

          {/* Topic Filters */}
          <AnimatePresence>
            {showFilters && allTopics.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <Card className="p-4 border-2">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <Hash className="w-4 h-4 text-primary" />
                      Filter by Topics
                    </h4>
                    {selectedTopics.size > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearAllFilters}
                        className="text-xs"
                      >
                        Clear all
                      </Button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {allTopics.map(topic => (
                      <Badge
                        key={topic}
                        variant={selectedTopics.has(topic) ? "default" : "outline"}
                        className="cursor-pointer transition-all hover:scale-105"
                        onClick={() => toggleTopic(topic)}
                      >
                        {topic}
                        {selectedTopics.has(topic) && <X className="w-3 h-3 ml-1" />}
                      </Badge>
                    ))}
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Filters Summary */}
          {(searchFilter || selectedTopics.size > 0 || sortBy !== 'relevance') && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-sm"
            >
              <Info className="w-4 h-4 text-primary" />
              <span className="text-muted-foreground">
                Active filters: {searchFilter && 'Search'} {selectedTopics.size > 0 && `${selectedTopics.size} topics`} {sortBy !== 'relevance' && `Sorted by ${sortBy}`}
              </span>
              <button
                onClick={clearAllFilters}
                className="text-primary hover:underline font-medium"
              >
                Clear all
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Results Grid - Grouped by Tier */}
      {filteredAndSortedItems.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-muted/50 flex items-center justify-center">
            <Search className="w-10 h-10 text-muted-foreground" />
          </div>
          <h3 className="text-2xl font-bold mb-2 text-foreground">No results found</h3>
          <p className="text-muted-foreground mb-6">Try adjusting your filters or search terms</p>
          <Button onClick={clearAllFilters} variant="outline">
            Clear Filters
          </Button>
        </motion.div>
      ) : (
        <div className="space-y-8">
          {/* Render each tier section */}
          {tierConfigs.map((tierConfig) => {
            const tierItems = itemsByTier.get(tierConfig.id) || [];
            if (tierItems.length === 0) return null;

            const isTierExpanded = expandedTiers.has(tierConfig.id);
            const TierIcon = tierConfig.icon;

            return (
              <motion.div
                key={tierConfig.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-4"
              >
                {/* Tier Header */}
                <div
                  className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all hover:shadow-lg ${tierConfig.borderColor} bg-gradient-to-r ${tierConfig.gradient}`}
                  onClick={() => toggleTier(tierConfig.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${tierConfig.iconGradient} text-white shadow-lg`}>
                      <TierIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                        {tierConfig.id}
                        <Badge variant="secondary" className="ml-2">
                          {tierItems.length} {tierItems.length === 1 ? 'channel' : 'channels'}
                        </Badge>
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {tierConfig.label} • {tierConfig.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-6 h-6 text-foreground transition-transform ${isTierExpanded ? 'rotate-90' : ''}`}
                  />
                </div>

                {/* Tier Items */}
                <AnimatePresence>
                  {isTierExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-4 pl-4"
                    >
                      {tierItems.map((item, tierIndex) => {
                        // Find the global index for "Top Match" badge
                        const globalIndex = filteredAndSortedItems.findIndex(i => i.channel_id === item.channel_id);
                        const isTopThree = globalIndex < 3;
                        const isExpanded = expandedItems.has(item.channel_id);
                        const isSaved = savedInfluencers.has(item.channel_id);
                        const isSaving = savingInfluencer === item.channel_id;

                        return (
                          <motion.div
                            key={item.channel_id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: Math.min(tierIndex * 0.05, 0.5) }}
                          >
                <Card
                  className={`transition-all duration-300 hover:-translate-y-1 overflow-hidden border-2 ${
                    isTopThree ? 'ring-2 ring-yellow-500/50 border-yellow-500/30' : 'border-border'
                  } hover:shadow-2xl`}
                  style={{
                    background: themeMode === 'dark'
                      ? 'linear-gradient(145deg, #0f172a 0%, #1e293b 100%)'
                      : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                    boxShadow: isTopThree
                      ? themeMode === 'dark'
                        ? '0 10px 30px rgba(234, 179, 8, 0.3)'
                        : '0 10px 30px rgba(234, 179, 8, 0.2)'
                      : undefined
                  }}
                >
                  {/* Top Badge */}
                  {isTopThree && (
                    <div className="absolute top-0 right-0 px-4 py-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-bold rounded-bl-xl flex items-center gap-1">
                      <Award className="w-3 h-3" />
                      Top {globalIndex + 1} Match
                    </div>
                  )}

                  <CardContent className="p-6">
                    {/* Main Content */}
                    <div className="flex items-start gap-6">
                      {/* Channel Thumbnail */}
                      <motion.div 
                        className="flex-shrink-0"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-muted ring-2 ring-border/50 shadow-lg">
                          <img 
                            src={item.thumbnail_url || `https://yt3.ggpht.com/ytc/${item.channel_id}=s176-c-k-c0x00ffffff-no-rj`}
                            alt={item.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = `https://yt3.ggpht.com/ytc/${item.channel_id}=s88-c-k-c0x00ffffff-no-rj`;
                            }}
                          />
                        </div>
                      </motion.div>

                      {/* Channel Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-2xl font-bold text-foreground truncate mb-2">
                              {item.title || 'Untitled Channel'}
                            </h3>
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge className="font-semibold bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0">
                                <Target className="w-3 h-3 mr-1" />
                                {(item.similarity * 100).toFixed(1)}% match
                              </Badge>
                              <Badge variant="outline" className="font-mono text-xs">
                                #{globalIndex + 1}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        {/* Statistics - Compact */}
                        <div className="flex items-center gap-6 mb-4">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-blue-500/10">
                              <Users className="w-4 h-4 text-blue-500" />
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Subscribers</p>
                              <p className="text-sm font-bold text-foreground">
                                {Math.round(item.subscriber_count).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div className="h-8 w-px bg-border" />
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-purple-500/10">
                              <Eye className="w-4 h-4 text-purple-500" />
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Total Views</p>
                              <p className="text-sm font-bold text-foreground">
                                {Math.round(item.view_count).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onToggleExpanded(item.channel_id)}
                            className="group"
                          >
                            <ChevronDown className={`w-4 h-4 mr-2 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                            {isExpanded ? 'Show Less' : 'Show More'}
                          </Button>

                          <Button
                            variant={isSaved ? "destructive" : "outline"}
                            size="sm"
                            onClick={() => isSaved ? onRemoveInfluencer(item) : onSaveInfluencer(item)}
                            disabled={isSaving}
                            className={isSaved ? '' : 'border-green-500/50 text-green-600 dark:text-green-400 hover:bg-green-500/10'}
                          >
                            {isSaving ? (
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                              <Heart className={`w-4 h-4 mr-2 ${isSaved ? 'fill-current' : ''}`} />
                            )}
                            {isSaved ? 'Saved' : 'Save'}
                          </Button>

                          <Button
                            size="sm"
                            onClick={() => onChannelAnalysis(item.channel_id)}
                            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
                          >
                            <BarChart3 className="w-4 h-4 mr-2" />
                            Analyze Channel
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(`https://youtube.com/channel/${item.channel_id}/about`, '_blank')}
                            className="border-green-500/50 text-green-600 dark:text-green-400 hover:bg-green-500/10"
                          >
                            <Mail className="w-4 h-4 mr-2" />
                            Contact
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(`https://youtube.com/channel/${item.channel_id}`, '_blank')}
                            className="group"
                          >
                            <ExternalLink className="w-4 h-4 mr-2 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            View on YouTube
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Expanded Content */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-6 pt-6 border-t border-border/50 space-y-6">
                            {/* Description */}
                            <div>
                              <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                                <Info className="w-4 h-4 text-primary" />
                                Channel Description
                              </h4>
                              <p className="text-sm text-muted-foreground leading-relaxed">
                                {item.description || 'No description available'}
                              </p>
                            </div>

                            {/* Topics */}
                            {item.topics && item.topics.length > 0 && (
                              <div>
                                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
                                  <Hash className="w-4 h-4 text-primary" />
                                  Content Topics
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                  {item.topics.map((topic) => (
                                    <Badge
                                      key={topic}
                                      variant="outline"
                                      className="text-xs px-3 py-1 border-primary/30 text-primary hover:bg-primary/10 cursor-pointer transition-colors"
                                      onClick={() => {
                                        toggleTopic(topic);
                                        setShowFilters(true);
                                      }}
                                    >
                                      {topic}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Tags */}
                            {item.tags && item.tags.length > 0 && (
                              <div>
                                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
                                  <Zap className="w-4 h-4 text-primary" />
                                  Tags
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                  {item.tags.map((tag) => (
                                    <Badge
                                      key={tag}
                                      variant="secondary"
                                      className="text-xs px-2 py-1"
                                    >
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Results Summary */}
      <motion.div
        className="mt-8 p-6 rounded-2xl border border-border/50 bg-muted/20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-1">Search Summary</h4>
            <p className="text-xs text-muted-foreground">
              Showing {filteredAndSortedItems.length} of {items.length} results • {savedInfluencers.size} saved
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {/* Export functionality */}}
              className="group"
            >
              <Download className="w-4 h-4 mr-2 group-hover:translate-y-0.5 transition-transform" />
              Export Results
            </Button>
          </div>
        </div>
      </motion.div>
    </>
  );
};
