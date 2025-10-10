import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  BarChart3, 
  Download, 
  X, 
  FileText, 
  Loader2 
} from 'lucide-react';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { Alert, AlertDescription } from '../components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../components/ui/dialog';
import { channelService } from '../services/channelService';
import type { 
  ChannelAnalysisResponse, 
  LookalikeChannelsResponse, 
  BasicChannelInfo 
} from '../services/channelService';
import { ChannelBasicInfo } from '../components/ChannelBasicInfo';
import { PredictionCharts } from '../components/PredictionCharts';
import { TopicWordCloud } from '../components/TopicWordCloud';
import { BrandingKeywords } from '../components/BrandingKeywords';
import { LookalikeChannels } from '../components/LookalikeChannels';
import { Spinner, LoadingOverlay, ButtonSpinner } from '@/components/ui/spinner';
import toast from 'react-hot-toast';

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
  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false);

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
      setAnalysisData(analysis);

      // Get lookalike channels if cluster_id is available
      if (channelInfo.cluster_id) {
        const lookalike = await channelService.getLookalikeChannels(
          channelInfo.cluster_id
        );
        console.log('Lookalike data received:', lookalike);
        
        // Filter out current channel from lookalike results
        const filteredLookalike = filterCurrentChannelFromLookalikes(lookalike, channelInfo.channel_id);
        setLookalikeData(filteredLookalike);
      } else {
        console.log('No cluster_id available for lookalike channels');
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
        console.log('Analysis data received:', analysis);
        setAnalysisData(analysis);
        
        // Get lookalike channels if cluster_id is available
        if (analysis.basic_details.cluster_id) {
          const lookalike = await channelService.getLookalikeChannels(
            analysis.basic_details.cluster_id
          );
          console.log('Lookalike data received:', lookalike);
          
          // Filter out current channel from lookalike results
          const filteredLookalike = filterCurrentChannelFromLookalikes(lookalike, analysis.basic_details.channel_id);
          setLookalikeData(filteredLookalike);
        } else {
          console.log('No cluster_id available for lookalike channels');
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
    if (channel && lookalikeData) {
      const basicInfo: BasicChannelInfo = {
        channel_id: channel.channel_id,
        title: channel.channel_name,
        subscriber_count: channel.subscriber_count.toString(),
        cluster_id: lookalikeData.cluster_id,
        found_in_channels: true,
        found_in_summaries: true,
      };
      handleChannelSelect(basicInfo);
    }
  };

  const handleDownloadReport = () => {
    setDownloadDialogOpen(true);
  };

  const generatePDFReport = () => {
    toast.success('PDF download will be implemented with jsPDF library');
    setDownloadDialogOpen(false);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background gradient */}
      <div 
        className="absolute top-[10%] right-[5%] w-[40%] h-[60%] pointer-events-none z-0"
        style={{
          background: themeMode === 'dark'
            ? 'radial-gradient(circle, rgba(91, 141, 239, 0.08) 0%, rgba(91, 141, 239, 0) 70%)'
            : 'radial-gradient(circle, rgba(0, 98, 255, 0.04) 0%, rgba(0, 98, 255, 0) 70%)',
        }}
      />

      <div className="container mx-auto px-4 py-8 relative z-10 max-w-7xl">
        {/* Header Section */}
        <div className="mb-6 animate-fadeIn">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            Channel Analysis
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl leading-relaxed">
            Get deep insights into YouTube channel performance, growth predictions, and discover similar channels
          </p>
        </div>

        {/* Search Section */}
        <div
          className="p-6 md:p-8 mb-6 rounded-3xl shadow-2xl animate-scaleIn"
          style={{
            background: themeMode === 'dark'
              ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
            border: themeMode === 'dark' 
              ? '1px solid rgba(91, 141, 239, 0.15)' 
              : '1px solid rgba(0, 98, 255, 0.08)',
            boxShadow: themeMode === 'dark'
              ? '0 20px 40px rgba(0, 0, 0, 0.2)'
              : '0 20px 40px rgba(0, 98, 255, 0.1)',
          }}
        >
          <h2 className="text-2xl font-semibold mb-4">
            Enter Channel Name & Analyze
          </h2>
          
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1">
              {searchResults.length > 1 ? (
                <select
                  className="w-full px-4 py-3 border rounded-xl bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                <Input
                  type="text"
                  placeholder="Enter channel name (e.g., 'Sirasa TV') or YouTube URL and click Analyze"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAnalyzeChannel()}
                  className="w-full px-4 py-3 text-base"
                />
              )}
            </div>
            <div>
              <Button
                size="lg"
                onClick={selectedChannel && searchResults.length > 1 ? () => handleChannelSelect(selectedChannel) : handleAnalyzeChannel}
                disabled={loading}
                className="py-3 px-6 text-lg font-semibold"
                style={{
                  background: themeMode === 'dark'
                    ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                    : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                  boxShadow: themeMode === 'dark'
                    ? '0 8px 20px rgba(91, 141, 239, 0.3)'
                    : '0 8px 20px rgba(0, 98, 255, 0.2)',
                }}
              >
                {loading ? (
                  <ButtonSpinner isLoading={true} loadingText="Analyzing..." />
                ) : (
                  <>
                    <BarChart3 className="w-5 h-5 mr-2" />
                    Analyze Channel
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Search Results */}
          {searchResults.length > 1 && (
            <div className="mb-3">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Found {searchResults.length} channels. Select one to analyze:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {searchResults.map((result) => (
                  <Card 
                    key={result.channel_id}
                    className="cursor-pointer transition-all hover:-translate-y-1 hover:shadow-lg"
                    onClick={() => handleChannelSelect(result)}
                  >
                    <CardContent className="p-4">
                      <p className="font-semibold text-sm mb-1">
                        {result.title}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {channelService.formatNumber(parseInt(result.subscriber_count))} subscribers
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <p className="text-sm text-gray-600 dark:text-gray-400 italic">
            Try searching for: "Sirasa TV", "TV Derana", "Lakai Sikai", "IRAJ", or "Sinhala Tech Show"
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-8">
            <div className="text-center">
              <Spinner size="xl" variant="primary" />
              <p className="text-lg text-gray-600 dark:text-gray-400 mt-4">
                Analyzing channel data...
              </p>
            </div>
          </div>
        )}

        {/* Analysis Results */}
        {analysisData && !loading && (
          <div className="animate-fadeIn">
            {/* Header with Download Button */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-3xl font-bold">
                Analysis Report
              </h2>
              <Button
                variant="outline"
                onClick={handleDownloadReport}
                className="font-semibold"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Report
              </Button>
            </div>

            {/* Analysis Content in Flexible Layout */}
            <div className="flex flex-col gap-6">
              {/* Basic Info and Predictions Row */}
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="flex-1 lg:w-1/3">
                  <ChannelBasicInfo 
                    channelData={analysisData.basic_details} 
                    themeMode={themeMode}
                  />
                </div>
                <div className="flex-1 lg:w-2/3">
                  {analysisData.predictions ? (
                    <PredictionCharts
                      predictions={analysisData.predictions}
                      currentSubscribers={analysisData.basic_details.subscriber_count}
                      currentViews={analysisData.basic_details.total_view_count}
                      themeMode={themeMode}
                    />
                  ) : (
                    <Card
                      className="rounded-2xl"
                      style={{
                        background: themeMode === 'dark'
                          ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                          : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                        border: themeMode === 'dark' 
                          ? '1px solid rgba(91, 141, 239, 0.15)' 
                          : '1px solid rgba(0, 98, 255, 0.08)',
                      }}
                    >
                      <CardContent className="p-8 text-center">
                        <p className="text-lg text-gray-600 dark:text-gray-400">
                          No prediction data available for this channel
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>

              {/* Topics and Keywords Row */}
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1">
                  <TopicWordCloud 
                    topics={analysisData.topic_categories} 
                    themeMode={themeMode}
                  />
                </div>
                <div className="flex-1">
                  <BrandingKeywords 
                    keywords={analysisData.branding_keywords} 
                    themeMode={themeMode}
                  />
                </div>
              </div>

              {/* Lookalike Channels */}
              {lookalikeData && (
                <div>
                  <LookalikeChannels 
                    lookalikeData={lookalikeData} 
                    themeMode={themeMode}
                    onChannelClick={handleLookalikeChannelClick}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Download Dialog */}
        <Dialog
          open={downloadDialogOpen}
          onOpenChange={setDownloadDialogOpen}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex justify-between items-center">
                Download Analysis Report
                <button 
                  onClick={() => setDownloadDialogOpen(false)}
                  className="hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="mb-4">
                Choose the format for your channel analysis report:
              </p>
              <Button
                variant="outline"
                onClick={generatePDFReport}
                className="w-full justify-start p-4 h-auto"
              >
                <FileText className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <p className="font-semibold">PDF Report</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Complete analysis with charts and insights
                  </p>
                </div>
              </Button>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDownloadDialogOpen(false)}>
                Cancel
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};
