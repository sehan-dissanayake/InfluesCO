import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Avatar,
  Paper,
  LinearProgress,
  Divider,
} from '@mui/material';
import {
  Analytics,
  Share,
  ThumbUp,
  Chat,
  YouTube,
  Instagram,
  Twitter,
  PlayArrow,
} from '@mui/icons-material';
import { useThemeContext } from '../contexts/ThemeContext';

export const AnalyzeChannel: React.FC = () => {
  const { theme: themeMode } = useThemeContext();
  const [channelUrl, setChannelUrl] = useState('');

  const handleAnalyze = () => {
    // TODO: Implement channel analysis logic
    console.log('Analyzing channel:', channelUrl);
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
          Analyze Channel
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
          Get deep insights into influencer performance and audience demographics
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
          Enter Channel URL or Username
          </Typography>
          
          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, md: 9 }}>
              <TextField
                fullWidth
              placeholder="Enter YouTube, Instagram, or Twitter URL/username..."
                value={channelUrl}
                onChange={(e) => setChannelUrl(e.target.value)}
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
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleAnalyze}
                startIcon={<Analytics />}
                sx={{
                  py: 2,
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
                Analyze
              </Button>
            </Grid>
          </Grid>

          <Divider sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary">
              Supported Platforms
            </Typography>
          </Divider>

          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Chip
              icon={<YouTube />}
              label="YouTube"
              variant="outlined"
              sx={{
                borderColor: themeMode === 'dark' ? 'error.light' : 'error.main',
                color: themeMode === 'dark' ? 'error.light' : 'error.main',
                '&:hover': {
                  backgroundColor: themeMode === 'dark' ? 'rgba(244, 67, 54, 0.1)' : 'rgba(244, 67, 54, 0.05)',
                }
              }}
            />
            <Chip
              icon={<Instagram />}
              label="Instagram"
              variant="outlined"
              sx={{
                borderColor: themeMode === 'dark' ? 'secondary.light' : 'secondary.main',
                color: themeMode === 'dark' ? 'secondary.light' : 'secondary.main',
                '&:hover': {
                  backgroundColor: themeMode === 'dark' ? 'rgba(233, 30, 99, 0.1)' : 'rgba(233, 30, 99, 0.05)',
                }
              }}
            />
            <Chip
              icon={<Twitter />}
              label="Twitter"
              variant="outlined"
              sx={{
                borderColor: themeMode === 'dark' ? 'info.light' : 'info.main',
                color: themeMode === 'dark' ? 'info.light' : 'info.main',
                '&:hover': {
                  backgroundColor: themeMode === 'dark' ? 'rgba(33, 150, 243, 0.1)' : 'rgba(33, 150, 243, 0.05)',
                }
              }}
            />
          </Box>
        </Paper>

      {/* Sample Analysis Results */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2 }}>
          Sample Analysis Report
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Here's an example of the comprehensive insights you'll receive
          </Typography>
        </Box>

        <Grid container spacing={4} sx={{ mb: 6 }}>
        {/* Channel Overview */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Card
              elevation={themeMode === 'dark' ? 4 : 2}
              sx={{
                height: '100%',
                background: themeMode === 'dark'
                  ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                  : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                border: '1px solid',
                borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
                borderRadius: 3,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: themeMode === 'dark'
                    ? '0 20px 40px rgba(0, 0, 0, 0.3)'
                    : '0 20px 40px rgba(0, 98, 255, 0.15)',
                }
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
            Channel Overview
                </Typography>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
                  <Avatar
                    sx={{
                      width: 64,
                      height: 64,
                      mr: 3,
                      background: 'linear-gradient(135deg, #FF4444 0%, #FF6666 100%)',
                    }}
                  >
                    <YouTube />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Sample Channel
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      @samplechannel
                    </Typography>
                    <Chip
                      label="YouTube"
                      size="small"
                      sx={{
                        bgcolor: themeMode === 'dark' ? 'error.dark' : 'error.light',
                        color: themeMode === 'dark' ? 'error.light' : 'error.dark',
                        fontSize: '0.75rem',
                      }}
                    />
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Subscribers
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        542K
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={75}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        bgcolor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                        '& .MuiLinearProgress-bar': {
                          borderRadius: 4,
                          bgcolor: 'primary.main',
                        }
                      }}
                    />
                  </Box>
                  
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Avg. Views
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        125K
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={60}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        bgcolor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                        '& .MuiLinearProgress-bar': {
                          borderRadius: 4,
                          bgcolor: 'success.main',
                        }
                      }}
                    />
                  </Box>
                  
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Engagement Rate
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        4.2%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={84}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        bgcolor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                        '& .MuiLinearProgress-bar': {
                          borderRadius: 4,
                          bgcolor: 'warning.main',
                        }
                      }}
                    />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

        {/* Performance Metrics */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <Card
              elevation={themeMode === 'dark' ? 4 : 2}
              sx={{
                height: '100%',
                background: themeMode === 'dark'
                  ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                  : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                border: '1px solid',
                borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
                borderRadius: 3,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: themeMode === 'dark'
                    ? '0 20px 40px rgba(0, 0, 0, 0.3)'
                    : '0 20px 40px rgba(0, 98, 255, 0.15)',
                }
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 4 }}>
            Performance Metrics
                </Typography>
                
                <Grid container spacing={3} sx={{ mb: 4 }}>
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        textAlign: 'center',
                        background: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.1)' : 'rgba(0, 98, 255, 0.05)',
                        border: '1px solid',
                        borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.2)' : 'rgba(0, 98, 255, 0.1)',
                        borderRadius: 2,
                      }}
                    >
                      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1, color: 'primary.main' }}>
                        2.1M
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Views
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        textAlign: 'center',
                        background: themeMode === 'dark' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(76, 175, 80, 0.05)',
                        border: '1px solid',
                        borderColor: themeMode === 'dark' ? 'rgba(76, 175, 80, 0.2)' : 'rgba(76, 175, 80, 0.1)',
                        borderRadius: 2,
                      }}
                    >
                      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1, color: 'success.main' }}>
                        87K
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Likes
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        textAlign: 'center',
                        background: themeMode === 'dark' ? 'rgba(156, 39, 176, 0.1)' : 'rgba(156, 39, 176, 0.05)',
                        border: '1px solid',
                        borderColor: themeMode === 'dark' ? 'rgba(156, 39, 176, 0.2)' : 'rgba(156, 39, 176, 0.1)',
                        borderRadius: 2,
                      }}
                    >
                      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1, color: 'secondary.main' }}>
                        12K
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Shares
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        textAlign: 'center',
                        background: themeMode === 'dark' ? 'rgba(255, 152, 0, 0.1)' : 'rgba(255, 152, 0, 0.05)',
                        border: '1px solid',
                        borderColor: themeMode === 'dark' ? 'rgba(255, 152, 0, 0.2)' : 'rgba(255, 152, 0, 0.1)',
                        borderRadius: 2,
                      }}
                    >
                      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1, color: 'warning.main' }}>
                        +15%
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Growth Rate
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>

                <Divider sx={{ my: 4 }} />

                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
            Audience Demographics
                </Typography>
                
                <Grid container spacing={4}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, fontWeight: 600 }}>
                      Top Countries
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">United States</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 100 }}>
                          <LinearProgress
                            variant="determinate"
                            value={45}
                            sx={{
                              flexGrow: 1,
                              height: 8,
                              borderRadius: 4,
                              mr: 2,
                              bgcolor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                              '& .MuiLinearProgress-bar': {
                                borderRadius: 4,
                                bgcolor: 'primary.main',
                              }
                            }}
                          />
                          <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 30 }}>
                            45%
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">United Kingdom</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 100 }}>
                          <LinearProgress
                            variant="determinate"
                            value={22}
                            sx={{
                              flexGrow: 1,
                              height: 8,
                              borderRadius: 4,
                              mr: 2,
                              bgcolor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                              '& .MuiLinearProgress-bar': {
                                borderRadius: 4,
                                bgcolor: 'success.main',
                              }
                            }}
                          />
                          <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 30 }}>
                            22%
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">Canada</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 100 }}>
                          <LinearProgress
                            variant="determinate"
                            value={18}
                            sx={{
                              flexGrow: 1,
                              height: 8,
                              borderRadius: 4,
                              mr: 2,
                              bgcolor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                              '& .MuiLinearProgress-bar': {
                                borderRadius: 4,
                                bgcolor: 'warning.main',
                              }
                            }}
                          />
                          <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 30 }}>
                            18%
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Grid>
                  
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, fontWeight: 600 }}>
                      Age Groups
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">25-34</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 100 }}>
                          <LinearProgress
                            variant="determinate"
                            value={38}
                            sx={{
                              flexGrow: 1,
                              height: 8,
                              borderRadius: 4,
                              mr: 2,
                              bgcolor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                              '& .MuiLinearProgress-bar': {
                                borderRadius: 4,
                                bgcolor: 'primary.main',
                              }
                            }}
                          />
                          <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 30 }}>
                            38%
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">18-24</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 100 }}>
                          <LinearProgress
                            variant="determinate"
                            value={29}
                            sx={{
                              flexGrow: 1,
                              height: 8,
                              borderRadius: 4,
                              mr: 2,
                              bgcolor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                              '& .MuiLinearProgress-bar': {
                                borderRadius: 4,
                                bgcolor: 'success.main',
                              }
                            }}
                          />
                          <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 30 }}>
                            29%
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">35-44</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 100 }}>
                          <LinearProgress
                            variant="determinate"
                            value={21}
                            sx={{
                              flexGrow: 1,
                              height: 8,
                              borderRadius: 4,
                              mr: 2,
                              bgcolor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                              '& .MuiLinearProgress-bar': {
                                borderRadius: 4,
                                bgcolor: 'warning.main',
                              }
                            }}
                          />
                          <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 30 }}>
                            21%
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

      {/* Recent Videos/Posts */}
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 4 }}>
          Recent Content Performance
          </Typography>
          <Grid container spacing={3}>
          {[1, 2, 3, 4].map((item) => (
              <Grid size={{ xs: 12, md: 6, lg: 3 }} key={item}>
                <Card
                  elevation={themeMode === 'dark' ? 4 : 2}
                  sx={{
                    height: '100%',
                    background: themeMode === 'dark'
                      ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                      : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                    border: '1px solid',
                    borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
                    borderRadius: 3,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: themeMode === 'dark'
                        ? '0 20px 40px rgba(0, 0, 0, 0.3)'
                        : '0 20px 40px rgba(0, 98, 255, 0.15)',
                    }
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        width: '100%',
                        height: 96,
                        mb: 2,
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #5B8DEF 0%, #9C27B0 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <PlayArrow sx={{ fontSize: 40, color: 'white' }} />
                    </Paper>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, lineHeight: 1.3 }}>
                Video Title {item}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                {Math.floor(Math.random() * 500 + 50)}K views • 2 days ago
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <ThumbUp sx={{ fontSize: 14, color: 'success.main' }} />
                        <Typography variant="caption" color="success.main" sx={{ fontWeight: 600 }}>
                          {Math.floor(Math.random() * 20 + 5)}K
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Chat sx={{ fontSize: 14, color: 'primary.main' }} />
                        <Typography variant="caption" color="primary.main" sx={{ fontWeight: 600 }}>
                          {Math.floor(Math.random() * 1000 + 100)}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Share sx={{ fontSize: 14, color: 'secondary.main' }} />
                        <Typography variant="caption" color="secondary.main" sx={{ fontWeight: 600 }}>
                          {Math.floor(Math.random() * 500 + 50)}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    </Box>
  );
};