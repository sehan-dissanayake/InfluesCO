import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Paper,
  CircularProgress,
  Alert,
  Autocomplete,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Analytics,
  Download,
  Close,
  PictureAsPdf,
} from '@mui/icons-material';
import { useThemeContext } from '../contexts/ThemeContext';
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
import toast from 'react-hot-toast';

export const AnalyzeChannel: React.FC = () => {
  const { theme: themeMode } = useThemeContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<BasicChannelInfo[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<BasicChannelInfo | null>(null);
  const [analysisData, setAnalysisData] = useState<ChannelAnalysisResponse | null>(null);
  const [lookalikeData, setLookalikeData] = useState<LookalikeChannelsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false);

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
    <Box sx={{ 
      minHeight: '100vh',
      position: 'relative',
      overflow: 'hidden',
      '&::before': {
        content: '""',
        position: 'absolute',
        top: '10%',
        right: '5%',
        width: '40%',
        height: '60%',
        background: themeMode === 'dark'
          ? 'radial-gradient(circle, rgba(91, 141, 239, 0.08) 0%, rgba(91, 141, 239, 0) 70%)'
          : 'radial-gradient(circle, rgba(0, 98, 255, 0.04) 0%, rgba(0, 98, 255, 0) 70%)',
        zIndex: 0,
        pointerEvents: 'none',
      }
    }}>
      <Container maxWidth="lg" sx={{ py: 8, position: 'relative', zIndex: 1 }}>
        {/* Header Section */}
        <Box sx={{ mb: 6, animation: 'fadeIn 0.8s ease-out' }}>
          <Typography
            variant="h2"
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 'bold',
              fontSize: { xs: '2.5rem', md: '3.5rem' },
              mb: 3,
            }}
          >
            Channel Analysis
          </Typography>
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{
              maxWidth: 600,
              lineHeight: 1.6,
              animation: 'fadeIn 0.8s ease-out 0.2s both',
            }}
          >
            Get deep insights into YouTube channel performance, growth predictions, and discover similar channels
          </Typography>
        </Box>

        {/* Search Section */}
        <Paper
          elevation={themeMode === 'dark' ? 6 : 4}
          sx={{
            p: { xs: 4, md: 6 },
            mb: 6,
            borderRadius: 4,
            background: themeMode === 'dark'
              ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
            border: '1px solid',
            borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
            boxShadow: themeMode === 'dark'
              ? '0 20px 40px rgba(0, 0, 0, 0.2)'
              : '0 20px 40px rgba(0, 98, 255, 0.1)',
            animation: 'scaleIn 0.5s ease-out',
          }}
        >
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 4 }}>
            Enter Channel Name & Analyze
          </Typography>
          
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, mb: 4 }}>
            <Box sx={{ flex: 1 }}>
              {searchResults.length > 1 ? (
                <Autocomplete
                  options={searchResults}
                  getOptionLabel={(option) => `${option.title} (${channelService.formatNumber(parseInt(option.subscriber_count))} subscribers)`}
                  value={selectedChannel}
                  onChange={(_, newValue) => setSelectedChannel(newValue)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Select a channel from search results"
                      fullWidth
                    />
                  )}
                />
              ) : (
                <TextField
                  fullWidth
                  placeholder="Enter channel name (e.g., 'Sirasa TV') or YouTube URL and click Analyze"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAnalyzeChannel()}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      transition: 'all 0.3s ease',
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                        borderWidth: '2px',
                      },
                    }
                  }}
                />
              )}
            </Box>
            <Box>
              <Button
                variant="contained"
                size="large"
                onClick={selectedChannel && searchResults.length > 1 ? () => handleChannelSelect(selectedChannel) : handleAnalyzeChannel}
                startIcon={<Analytics />}
                disabled={loading}
                sx={{
                  py: 2,
                  px: 4,
                  textTransform: 'none',
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  borderRadius: 2,
                  background: themeMode === 'dark'
                    ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                    : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                  boxShadow: themeMode === 'dark'
                    ? '0 8px 20px rgba(91, 141, 239, 0.3)'
                    : '0 8px 20px rgba(0, 98, 255, 0.2)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: themeMode === 'dark'
                      ? '0 12px 28px rgba(91, 141, 239, 0.4)'
                      : '0 12px 28px rgba(0, 98, 255, 0.3)',
                  }
                }}
              >
                {loading ? (
                  <CircularProgress size={20} color="inherit" />
                ) : (
                  'Analyze Channel'
                )}
              </Button>
            </Box>
          </Box>

          {/* Search Results */}
          {searchResults.length > 1 && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                Found {searchResults.length} channels. Select one to analyze:
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 2 }}>
                {searchResults.map((result) => (
                  <Card 
                    key={result.channel_id}
                    sx={{ 
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: 2,
                      }
                    }}
                    onClick={() => handleChannelSelect(result)}
                  >
                    <CardContent sx={{ p: 2 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {result.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {channelService.formatNumber(parseInt(result.subscriber_count))} subscribers
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            </Box>
          )}

          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
            Try searching for: "Sirasa TV", "TV Derana", "Lakai Sikai", "IRAJ", or "Sinhala Tech Show"
          </Typography>
        </Paper>

        {/* Error Message */}
        {error && (
          <Alert severity="error" sx={{ mb: 4 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Loading State */}
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <Box sx={{ textAlign: 'center' }}>
              <CircularProgress size={60} sx={{ mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                Analyzing channel data...
              </Typography>
            </Box>
          </Box>
        )}

        {/* Analysis Results */}
        {analysisData && !loading && (
          <Box sx={{ animation: 'fadeIn 0.5s ease-out' }}>
            {/* Header with Download Button */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                Analysis Report
              </Typography>
              <Button
                variant="outlined"
                startIcon={<Download />}
                onClick={handleDownloadReport}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 600,
                }}
              >
                Download Report
              </Button>
            </Box>

            {/* Analysis Content in Flexible Layout */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {/* Basic Info and Predictions Row */}
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 4 }}>
                <Box sx={{ flex: { xs: 1, lg: 1 } }}>
                  <ChannelBasicInfo 
                    channelData={analysisData.basic_details} 
                    themeMode={themeMode}
                  />
                </Box>
                <Box sx={{ flex: { xs: 1, lg: 2 } }}>
                  {analysisData.predictions ? (
                    <PredictionCharts
                      predictions={analysisData.predictions}
                      currentSubscribers={analysisData.basic_details.subscriber_count}
                      currentViews={analysisData.basic_details.total_view_count}
                      themeMode={themeMode}
                    />
                  ) : (
                    <Card
                      elevation={themeMode === 'dark' ? 4 : 2}
                      sx={{
                        background: themeMode === 'dark'
                          ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                          : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                        border: '1px solid',
                        borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
                        borderRadius: 3,
                      }}
                    >
                      <CardContent sx={{ p: 4, textAlign: 'center' }}>
                        <Typography variant="h6" color="text.secondary">
                          No prediction data available for this channel
                        </Typography>
                      </CardContent>
                    </Card>
                  )}
                </Box>
              </Box>

              {/* Topics and Keywords Row */}
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4 }}>
                <Box sx={{ flex: 1 }}>
                  <TopicWordCloud 
                    topics={analysisData.topic_categories} 
                    themeMode={themeMode}
                  />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <BrandingKeywords 
                    keywords={analysisData.branding_keywords} 
                    themeMode={themeMode}
                  />
                </Box>
              </Box>

              {/* Lookalike Channels */}
              {lookalikeData && (
                <Box>
                  <LookalikeChannels 
                    lookalikeData={lookalikeData} 
                    themeMode={themeMode}
                    onChannelClick={handleLookalikeChannelClick}
                  />
                </Box>
              )}
            </Box>
          </Box>
        )}

        {/* Download Dialog */}
        <Dialog
          open={downloadDialogOpen}
          onClose={() => setDownloadDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            Download Analysis Report
            <IconButton onClick={() => setDownloadDialogOpen(false)}>
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            <Typography variant="body1" sx={{ mb: 3 }}>
              Choose the format for your channel analysis report:
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<PictureAsPdf />}
                onClick={generatePDFReport}
                sx={{
                  justifyContent: 'flex-start',
                  p: 2,
                  textTransform: 'none',
                }}
              >
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    PDF Report
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Complete analysis with charts and insights
                  </Typography>
                </Box>
              </Button>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDownloadDialogOpen(false)}>
              Cancel
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};
