import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search,
  TrendingUp,
  Sparkles,
  Clock,
  Users,
  Eye,
  Play,
  Zap,
  Share2,
  Bookmark,
  RefreshCw,
  Brain,
  Activity,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Badge } from '../components/ui/badge';
import { channelService } from '../services/channelService';
import type { 
  ChannelAnalysisResponse, 
  LookalikeChannelsResponse, 
  BasicChannelInfo,
  AutocompleteResult
} from '../services/channelService';
import { PredictionCharts } from '../components/PredictionCharts';
import { TopicWordCloud } from '../components/TopicWordCloud';
import { BrandingKeywords } from '../components/BrandingKeywords';
import { LookalikeChannels } from '../components/LookalikeChannels';
import { ButtonSpinner } from '@/components/ui/spinner';
import toast from 'react-hot-toast';

const MotionCard = motion(Card);
const MotionButton = motion(Button);

export const AnalyzeChannel: React.FC = () => {
  const { theme: themeMode } = useThemeContext();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<BasicChannelInfo[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<BasicChannelInfo | null>(null);
  const [analysisData, setAnalysisData] = useState<ChannelAnalysisResponse | null>(null);
  const [lookalikeData, setLookalikeData] = useState<LookalikeChannelsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [predictionTimeRange, setPredictionTimeRange] = useState<'2weeks' | '1month' | '2months'>('2months');
  
  // Autocomplete states
  const [autocompleteSuggestions, setAutocompleteSuggestions] = useState<AutocompleteResult[]>([]);
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [autocompleteLoading, setAutocompleteLoading] = useState(false);
  const justSelectedRef = useRef(false);
  const previousQueryRef = useRef('');

  // Handle channelId from URL parameters
  useEffect(() => {
    const channelId = searchParams.get('channelId');
    if (channelId) {
      // Automatically analyze the channel when channelId is provided
      handleChannelIdAnalysis(channelId);
    }
  }, [searchParams]);

  // Helper function to analyze channel by ID from URL
  const handleChannelIdAnalysis = async (channelId: string) => {
    setLoading(true);
    setError(null);
    setAnalysisData(null);
    setLookalikeData(null);
    setSearchQuery(channelId);

    try {
      // Get basic channel info first
      const channelInfo = await channelService.getBasicChannelInfo(channelId);
      setSelectedChannel(channelInfo);
      
      // Then perform full analysis
      await analyzeChannel(channelInfo);
      
      toast.success('Channel analysis completed successfully!');
    } catch (error) {
      console.error('Channel ID analysis error:', error);
      setError('Failed to analyze channel. Please try again.');
      toast.error('Failed to analyze channel. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Helper function to filter out current channel from lookalike results
  const filterCurrentChannelFromLookalikes = (
    lookalikeResponse: LookalikeChannelsResponse, 
    currentChannelId: string
  ): LookalikeChannelsResponse => {
    return {
      ...lookalikeResponse,
      channels: lookalikeResponse.channels.filter(
        channel => channel.channel_id !== currentChannelId
      )
    };
  };

  const analyzeChannel = async (channelInfo: BasicChannelInfo) => {
    try {
      setSelectedChannel(channelInfo);
      
      // Get full analysis data
      const analysis = await channelService.getChannelAnalysis(channelInfo.channel_id);
      console.log('Analysis data received:', analysis);
      console.log('Full analysis.basic_details:', analysis.basic_details);
      console.log('channelInfo.cluster_id from parameter:', channelInfo.cluster_id);
      console.log('analysis.basic_details.cluster_id from API:', analysis.basic_details.cluster_id);
      setAnalysisData(analysis);

      // Get lookalike channels if cluster_id is available - check BOTH sources
      const clusterId = analysis.basic_details.cluster_id ?? channelInfo.cluster_id;
      console.log('Resolved cluster_id for lookalike:', clusterId);
      
      if (clusterId !== undefined && clusterId !== null) {
        console.log('Fetching lookalike channels for cluster_id:', clusterId);
        const lookalike = await channelService.getLookalikeChannels(clusterId);
        console.log('Lookalike data received:', lookalike);
        
        // Filter out current channel from lookalike results
        const filteredLookalike = filterCurrentChannelFromLookalikes(lookalike, channelInfo.channel_id);
        setLookalikeData(filteredLookalike);
      } else {
        console.log('No cluster_id available for lookalike channels');
        console.log('channelInfo:', channelInfo);
        console.log('analysis.basic_details:', analysis.basic_details);
      }

      toast.success('Channel analysis completed successfully!');
      setError(null); // Clear any previous errors
      
    } catch (error) {
      console.error('Analysis error:', error);
      setError('Failed to analyze channel. Please try again.');
      toast.error('Analysis failed. Please try again.');
      throw error;
    }
  };

  const handleAnalyzeChannel = async () => {
    if (!searchQuery.trim()) {
      toast.error('Please enter a channel name or URL');
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysisData(null);
    setLookalikeData(null);
    justSelectedRef.current = false; // Reset flag when analyzing

    try {
      // Check if it's a URL first
      const channelId = channelService.extractChannelIdFromUrl(searchQuery);
      
      if (channelId) {
        // Direct channel ID/URL - get basic info first, then analyze
        const channelInfo = await channelService.getBasicChannelInfo(channelId);
        await analyzeChannel(channelInfo);
      } else {
        // Channel name - use the new single endpoint
        const analysis = await channelService.analyzeChannelByName(searchQuery);
        console.log('Analysis data received (by name):', analysis);
        console.log('Full analysis.basic_details (by name):', analysis.basic_details);
        console.log('Cluster ID from analysis (by name):', analysis.basic_details.cluster_id);
        console.log('Type of cluster_id:', typeof analysis.basic_details.cluster_id);
        setAnalysisData(analysis);
        
        // Get lookalike channels if cluster_id is available
        const clusterId = analysis.basic_details.cluster_id;
        console.log('Resolved cluster_id for lookalike (by name):', clusterId);
        
        if (clusterId !== undefined && clusterId !== null) {
          console.log('Fetching lookalike channels for cluster_id (by name):', clusterId);
          const lookalike = await channelService.getLookalikeChannels(clusterId);
          console.log('Lookalike data received (by name):', lookalike);
          
          // Filter out current channel from lookalike results
          const filteredLookalike = filterCurrentChannelFromLookalikes(lookalike, analysis.basic_details.channel_id);
          setLookalikeData(filteredLookalike);
        } else {
          console.log('No cluster_id available for lookalike channels (by name)');
          console.log('Analysis basic_details (by name):', analysis.basic_details);
        }

        toast.success('Channel analysis completed successfully!');
        setError(null);
      }
      
    } catch (error) {
      console.error('Search and analyze error:', error);
      setError('Failed to find or analyze channel. Please try again.');
      toast.error('Failed to find or analyze channel. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChannelSelect = async (channelInfo: BasicChannelInfo) => {
    setSelectedChannel(channelInfo);
    setSearchResults([]);
    setLoading(true);
    await analyzeChannel(channelInfo);
    setLoading(false);
  };

  const handleLookalikeChannelClick = (channelId: string) => {
    const channel = lookalikeData?.channels.find(c => c.channel_id === channelId);
    console.log('Lookalike channel clicked:', channelId);
    console.log('Found channel:', channel);
    console.log('Current lookalikeData:', lookalikeData);
    
    if (channel && lookalikeData) {
      const basicInfo: BasicChannelInfo = {
        channel_id: channel.channel_id,
        title: channel.channel_name,
        subscriber_count: channel.subscriber_count.toString(),
        cluster_id: lookalikeData.cluster_id,
        found_in_channels: true,
        found_in_summaries: true,
      };
      console.log('Created basicInfo with cluster_id:', basicInfo.cluster_id);
      handleChannelSelect(basicInfo);
    }
  };

  // Autocomplete handler with debouncing
  useEffect(() => {
    const fetchAutocompleteSuggestions = async () => {
      // Check if user actually typed (query changed from previous value)
      // If query is the same as previous, user didn't type - they selected from dropdown
      if (previousQueryRef.current !== searchQuery) {
        justSelectedRef.current = false; // User is typing, reset the flag
        previousQueryRef.current = searchQuery;
      }
      
      // Don't fetch if user just selected a suggestion
      if (justSelectedRef.current) {
        return;
      }

      if (searchQuery.trim().length < 2) {
        setAutocompleteSuggestions([]);
        setShowAutocomplete(false);
        return;
      }

      // Don't show autocomplete if it's a URL
      if (channelService.extractChannelIdFromUrl(searchQuery)) {
        setAutocompleteSuggestions([]);
        setShowAutocomplete(false);
        return;
      }

      setAutocompleteLoading(true);
      try {
        const suggestions = await channelService.getAutocompleteSuggestions(searchQuery, 8);
        setAutocompleteSuggestions(suggestions);
        setShowAutocomplete(suggestions.length > 0);
      } catch (error) {
        console.error('Error fetching autocomplete suggestions:', error);
        setAutocompleteSuggestions([]);
        setShowAutocomplete(false);
      } finally {
        setAutocompleteLoading(false);
      }
    };

    // Debounce the autocomplete search
    const debounceTimer = setTimeout(() => {
      fetchAutocompleteSuggestions();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  // Handle selecting a suggestion from autocomplete
  const handleSelectSuggestion = (suggestion: AutocompleteResult) => {
    setSearchQuery(suggestion.title);
    setShowAutocomplete(false);
    setAutocompleteSuggestions([]); // Clear suggestions
    justSelectedRef.current = true; // Mark that user selected a suggestion
    previousQueryRef.current = suggestion.title; // Update previous query to match
  };


  // Suggested channels for empty state
  const suggestedChannels = [
    { name: 'Sirasa TV', icon: <Play className="w-4 h-4" /> },
    { name: 'TV Derana', icon: <Play className="w-4 h-4" /> },
    { name: 'Lakai Sikai', icon: <Play className="w-4 h-4" /> },
    { name: 'IRAJ', icon: <Play className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Sophisticated Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background/98 to-background/95" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.03),transparent_50%)]" />
      
      {/* Floating Gradient Orbs */}
      <motion.div 
        className="absolute top-20 right-20 w-96 h-96 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-full blur-3xl pointer-events-none"
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div 
        className="absolute bottom-20 left-20 w-80 h-80 bg-gradient-to-r from-emerald-500/5 to-cyan-500/5 rounded-full blur-3xl pointer-events-none"
        animate={{ 
          scale: [1.2, 1, 1.2],
          opacity: [0.4, 0.6, 0.4]
        }}
        transition={{ duration: 6, repeat: Infinity, delay: 2 }}
      />

      <div className="container mx-auto px-6 py-6 relative z-10 max-w-7xl">
        {/* Premium Header Section */}
        <motion.div 
          className="mb-12 pt-2"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <motion.h1 
                className="text-5xl md:text-6xl font-black mb-4 tracking-tight leading-tight"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <span className="block text-foreground">Deep Channel</span>
                <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600">
                  Analytics & Insights
                </span>
              </motion.h1>
              
              <motion.p 
                className="text-lg md:text-xl text-muted-foreground max-w-3xl leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
              >
                Comprehensive performance analysis, growth predictions, and audience insights powered by advanced machine learning algorithms.
              </motion.p>
            </div>
            
            {/* Quick Actions */}
            {analysisData && (
              <motion.div 
                className="flex items-center gap-3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
              >
                <Button variant="outline" size="sm" className="gap-2">
                  <Share2 className="w-4 h-4" />
                  Share
                </Button>
                <Button variant="outline" size="sm" className="gap-2">
                  <Bookmark className="w-4 h-4" />
                  Save
                </Button>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Premium Search Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <MotionCard 
            className="overflow-hidden border-primary/10 bg-card/80 backdrop-blur-xl mb-8"
            whileHover={{ y: -2 }}
            transition={{ duration: 0.3 }}
          >
            <CardContent className="p-8">
              {/* Search Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                    <Search className="w-6 h-6 text-primary" />
                    Search Channel
                  </h2>
                  <p className="text-muted-foreground">
                    Enter a channel name or YouTube URL to begin analysis
                  </p>
                </div>
                {analysisData && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery('');
                      setAnalysisData(null);
                      setLookalikeData(null);
                      setSelectedChannel(null);
                      setError(null);
                    }}
                    className="gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    New Search
                  </Button>
                )}
              </div>

              {/* Search Input */}
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1">
                  {searchResults.length > 1 ? (
                    <select
                      className="w-full px-6 py-4 border-2 border-primary/20 rounded-2xl bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-base font-medium"
                      value={selectedChannel?.channel_id || ''}
                      onChange={(e) => {
                        const channel = searchResults.find(r => r.channel_id === e.target.value);
                        setSelectedChannel(channel || null);
                      }}
                    >
                      <option value="">Select a channel from search results</option>
                      {searchResults.map((option) => (
                        <option key={option.channel_id} value={option.channel_id}>
                          {option.title} ({channelService.formatNumber(parseInt(option.subscriber_count))} subscribers)
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div>
                      <div className="relative">
                        <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          type="text"
                          placeholder="Start typing channel name (e.g., 'Sirasa') or paste YouTube URL..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleAnalyzeChannel()}
                          onFocus={() => {
                            if (autocompleteSuggestions.length > 0 && !justSelectedRef.current) {
                              setShowAutocomplete(true);
                            }
                          }}
                          onBlur={() => {
                            // Delay hiding to allow clicking on suggestions
                            setTimeout(() => setShowAutocomplete(false), 200);
                          }}
                          className="w-full pl-14 pr-6 py-4 text-base border-2 border-primary/20 rounded-2xl focus:border-primary transition-all font-medium"
                        />
                        {searchQuery && (
                          <button
                            onClick={() => {
                              setSearchQuery('');
                              setAutocompleteSuggestions([]);
                              setShowAutocomplete(false);
                            }}
                            className="absolute right-5 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                      
                      {/* Autocomplete Dropdown */}
                      <AnimatePresence>
                        {showAutocomplete && autocompleteSuggestions.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <motion.div
                              initial={{ y: -10 }}
                              animate={{ y: 0 }}
                              exit={{ y: -10 }}
                              className="mt-2 bg-card border-2 border-primary/20 rounded-2xl shadow-2xl overflow-hidden"
                            >
                              <div className="max-h-80 overflow-y-auto">
                                {autocompleteSuggestions.map((suggestion, index) => (
                                  <motion.div
                                    key={suggestion.channel_id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.2, delay: index * 0.05 }}
                                    className="px-5 py-4 hover:bg-primary/10 cursor-pointer transition-colors border-b border-border/50 last:border-b-0"
                                    onClick={() => handleSelectSuggestion(suggestion)}
                                  >
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                                        {suggestion.title.substring(0, 2).toUpperCase()}
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-foreground truncate">
                                          {suggestion.title}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                          {channelService.formatNumber(parseInt(suggestion.subscriber_count))} subscribers
                                        </p>
                                      </div>
                                      <Search className="w-4 h-4 text-muted-foreground shrink-0" />
                                    </div>
                                  </motion.div>
                                ))}
                              </div>
                              {autocompleteLoading && (
                                <div className="px-5 py-3 text-center text-sm text-muted-foreground border-t border-border/50">
                                  <div className="flex items-center justify-center gap-2">
                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                    Loading suggestions...
                                  </div>
                                </div>
                              )}
                            </motion.div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
                <MotionButton
                  size="lg"
                  onClick={selectedChannel && searchResults.length > 1 ? () => handleChannelSelect(selectedChannel) : handleAnalyzeChannel}
                  disabled={loading || !searchQuery.trim()}
                  className="px-8 py-4 text-base font-bold rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-xl hover:shadow-2xl transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? (
                    <ButtonSpinner isLoading={true} loadingText="Analyzing..." />
                  ) : (
                    <>
                      <Zap className="w-5 h-5 mr-2" />
                      Analyze Channel
                    </>
                  )}
                </MotionButton>
              </div>

              {/* Search Results Grid */}
              <AnimatePresence>
                {searchResults.length > 1 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-6"
                  >
                    <p className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      Found {searchResults.length} channels. Select one to analyze:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {searchResults.map((result, index) => (
                        <motion.div
                          key={result.channel_id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.1 }}
                        >
                          <MotionCard 
                            className="cursor-pointer border-primary/10 hover:border-primary/30 transition-all"
                            onClick={() => handleChannelSelect(result)}
                            whileHover={{ y: -4, scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <CardContent className="p-5">
                              <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                                  {result.title.substring(0, 2).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-bold text-sm truncate">
                                    {result.title}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {channelService.formatNumber(parseInt(result.subscriber_count))} subscribers
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </MotionCard>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Suggested Channels */}
              {!analysisData && !loading && (
                <div className="flex flex-wrap gap-2">
                  <span className="text-sm text-muted-foreground font-medium">Try:</span>
                  {suggestedChannels.map((channel, index) => (
                    <motion.button
                      key={channel.name}
                      onClick={() => setSearchQuery(channel.name)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 hover:from-blue-500/20 hover:to-purple-500/20 border border-primary/20 text-sm font-medium transition-all"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: 0.8 + index * 0.1 }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {channel.icon}
                      {channel.name}
                    </motion.button>
                  ))}
                </div>
              )}
            </CardContent>
          </MotionCard>
        </motion.div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Alert variant="destructive" className="mb-6 border-red-500/50 bg-red-500/10">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="ml-2 font-medium">
                  {error}
                </AlertDescription>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Premium Loading State */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <MotionCard className="overflow-hidden border-primary/20 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-emerald-500/5 backdrop-blur-xl mb-8">
                <CardContent className="p-12">
                  <div className="text-center space-y-6">
                    {/* Animated Spinner */}
                    <motion.div
                      className="flex justify-center"
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.5 }}
                    >
                      <div className="relative">
                        <motion.div
                          className="w-24 h-24 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500 opacity-20"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        />
                        <motion.div
                          className="absolute inset-0 flex items-center justify-center"
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <Brain className="w-12 h-12 text-primary" />
                        </motion.div>
                      </div>
                    </motion.div>

                    {/* Loading Text */}
                    <div className="space-y-3">
                      <motion.h3 
                        className="text-2xl font-bold"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                      >
                        Analyzing Channel Data
                      </motion.h3>
                      <motion.p 
                        className="text-muted-foreground max-w-md mx-auto"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                      >
                        Our AI is processing channel metrics, predictions, and insights. This may take a few moments...
                      </motion.p>
                    </div>

                    {/* Loading Steps */}
                    <div className="flex flex-col md:flex-row gap-4 justify-center items-center max-w-3xl mx-auto mt-8">
                      {[
                        { icon: Activity, label: 'Fetching Data', delay: 0.6 },
                        { icon: Brain, label: 'AI Analysis', delay: 0.8 },
                        { icon: TrendingUp, label: 'Predictions', delay: 1.0 },
                        { icon: Sparkles, label: 'Insights', delay: 1.2 },
                      ].map((step) => (
                        <motion.div
                          key={step.label}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-background/50 border border-primary/10"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: step.delay }}
                        >
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          >
                            <step.icon className="w-5 h-5 text-primary" />
                          </motion.div>
                          <span className="text-sm font-medium">{step.label}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </MotionCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Premium Analysis Results */}
        <AnimatePresence>
          {analysisData && !loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-8"
            >
              {/* Success Banner */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <Alert className="border-green-500/50 bg-gradient-to-r from-green-500/10 to-emerald-500/10">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  <AlertDescription className="ml-2 font-medium flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span>Analysis completed successfully!</span>
                      <Badge variant="outline" className="ml-2 border-green-500/30 bg-green-500/10">
                        <Clock className="w-3 h-3 mr-1" />
                        Just now
                      </Badge>
                    </div>
                  </AlertDescription>
                </Alert>
              </motion.div>

              {/* Hero/Header Section - Full Width */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <MotionCard className="overflow-hidden border-primary/10 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-emerald-500/5 backdrop-blur-xl">
                  <CardContent className="p-8">
                    <div className="flex flex-col md:flex-row gap-8 items-start">
                      {/* Channel Thumbnail - Large and Prominent */}
                      <motion.div
                        className="flex-shrink-0"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                      >
                        <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-3xl overflow-hidden border-4 border-primary/20 shadow-2xl">
                          {analysisData.basic_details.picture ? (
                            <img
                              src={analysisData.basic_details.picture}
                              alt={analysisData.basic_details.channel_name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                // Fallback to first thumbnail if main picture fails
                                const target = e.target as HTMLImageElement;
                                if (analysisData.basic_details.thumbnail_pictures && analysisData.basic_details.thumbnail_pictures.length > 0) {
                                  target.src = analysisData.basic_details.thumbnail_pictures[0];
                                }
                              }}
                            />
                          ) : analysisData.basic_details.thumbnail_pictures && analysisData.basic_details.thumbnail_pictures.length > 0 ? (
                            <img
                              src={analysisData.basic_details.thumbnail_pictures[0]}
                              alt={analysisData.basic_details.channel_name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-5xl font-black">
                              {analysisData.basic_details.channel_name.substring(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>
                      </motion.div>

                      {/* Channel Info and Key Metrics */}
                      <div className="flex-1 min-w-0">
                        {/* Channel Name and Description */}
                        <motion.div
                          className="mb-6"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.5, delay: 0.5 }}
                        >
                          <h2 className="text-3xl md:text-4xl font-black mb-3 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600">
                            {analysisData.basic_details.channel_name}
                          </h2>
                          <p className="text-muted-foreground text-lg line-clamp-2">
                            {analysisData.basic_details.description || 'No description available'}
                          </p>
                        </motion.div>

                        {/* Three Key Metrics - Horizontal Row */}
                        <motion.div
                          className="grid grid-cols-3 gap-6"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, delay: 0.6 }}
                        >
                          {[
                            {
                              icon: Users,
                              label: 'Subscribers',
                              value: channelService.formatNumber(analysisData.basic_details.subscriber_count),
                              gradient: 'from-blue-500 to-cyan-500',
                            },
                            {
                              icon: Eye,
                              label: 'Total Views',
                              value: channelService.formatNumber(analysisData.basic_details.total_view_count),
                              gradient: 'from-purple-500 to-pink-500',
                            },
                            {
                              icon: Play,
                              label: 'Videos',
                              value: analysisData.basic_details.video_count.toLocaleString(),
                              gradient: 'from-emerald-500 to-teal-500',
                            },
                          ].map((metric, index) => (
                            <motion.div
                              key={metric.label}
                              className="text-center"
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ duration: 0.4, delay: 0.7 + index * 0.1 }}
                            >
                              <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${metric.gradient} flex items-center justify-center shadow-lg`}>
                                <metric.icon className="w-6 h-6 text-white" />
                              </div>
                              <p className="text-3xl font-black mb-1">{metric.value}</p>
                              <p className="text-sm text-muted-foreground font-medium">{metric.label}</p>
                            </motion.div>
                          ))}
                        </motion.div>
                      </div>
                    </div>
                  </CardContent>
                </MotionCard>
              </motion.div>

              {/* Growth Predictions Section - Side by Side */}
              {analysisData.predictions && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 }}
                >
                  <MotionCard className="overflow-hidden border-primary/10 bg-card/80 backdrop-blur-xl">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-3 text-2xl">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-white" />
                          </div>
                          Growth Predictions
                        </CardTitle>
                        {/* Time Range Selector */}
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground font-medium">Time Range:</span>
                          <div className="flex gap-1">
                            {[
                              { value: '2weeks' as const, label: '2 Weeks' },
                              { value: '1month' as const, label: '1 Month' },
                              { value: '2months' as const, label: '2 Months' },
                            ].map((option) => (
                              <Button
                                key={option.value}
                                variant={predictionTimeRange === option.value ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setPredictionTimeRange(option.value)}
                                className="text-xs"
                              >
                                {option.label}
                              </Button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <PredictionCharts
                        predictions={analysisData.predictions}
                        currentSubscribers={analysisData.basic_details.subscriber_count}
                        currentViews={analysisData.basic_details.total_view_count}
                        themeMode={themeMode}
                      />
                    </CardContent>
                  </MotionCard>
                </motion.div>
              )}

              {/* Keywords and Topics Section - Side by Side with Equal Height */}
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 1.0 }}
              >
                {/* Branding Keywords */}
                <motion.div
                  className="h-full"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 1.1 }}
                >
                  <BrandingKeywords 
                    keywords={analysisData.branding_keywords} 
                    themeMode={themeMode}
                  />
                </motion.div>

                {/* Topic Categories */}
                <motion.div
                  className="h-full"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 1.2 }}
                >
                  <TopicWordCloud 
                    topics={analysisData.topic_categories} 
                    themeMode={themeMode}
                  />
                </motion.div>
              </motion.div>

              {/* Lookalike Channels Section - Always Expanded */}
              {lookalikeData && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1.3 }}
                >
                  <LookalikeChannels 
                    lookalikeData={lookalikeData} 
                    themeMode={themeMode}
                    onChannelClick={handleLookalikeChannelClick}
                  />
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};
