import React from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Avatar,
  Paper,
} from '@mui/material';
import {
  Campaign,
  PersonAdd,
  TrendingUp,
  Search,
  Create,
  Assessment,
  CheckCircle,
  ArrowForward,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';

export const BrandDashboard: React.FC = () => {
  const { user } = useAuth();
  const { theme: themeMode } = useThemeContext();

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
              fontSize: { xs: '2rem', md: '3rem' },
              mb: 2,
            }}
          >
            Brand Dashboard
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
            Welcome back, <Box component="span" sx={{ fontWeight: 'bold', color: themeMode === 'dark' ? 'primary.light' : 'primary.main' }}>{user?.full_name}</Box>! 
            Find the perfect influencers for your campaigns.
          </Typography>
        </Box>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 6 }}>
          <Grid size={{ xs: 12, md: 4 }}>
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
              <CardContent sx={{ p: 4, textAlign: 'center' }}>
                <Avatar
                  sx={{
                    bgcolor: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                    width: 60,
                    height: 60,
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <Campaign />
                </Avatar>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Active Campaigns
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1, color: 'primary.main' }}>
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No active campaigns yet
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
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
              <CardContent sx={{ p: 4, textAlign: 'center' }}>
                <Avatar
                  sx={{
                    bgcolor: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                    width: 60,
                    height: 60,
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <PersonAdd />
                </Avatar>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Saved Influencers
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1, color: 'success.main' }}>
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Build your influencer list
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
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
              <CardContent sx={{ p: 4, textAlign: 'center' }}>
                <Avatar
                  sx={{
                    bgcolor: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                    width: 60,
                    height: 60,
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <TrendingUp />
                </Avatar>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Total Reach
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1, color: 'secondary.main' }}>
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Potential audience reach
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Quick Actions and Activity */}
        <Grid container spacing={4} sx={{ mb: 6 }}>
          <Grid size={{ xs: 12, md: 6 }}>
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
                  transform: 'translateY(-2px)',
                  boxShadow: themeMode === 'dark'
                    ? '0 15px 30px rgba(0, 0, 0, 0.3)'
                    : '0 15px 30px rgba(0, 98, 255, 0.15)',
                }
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                  Quick Actions
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<Search />}
                    endIcon={<ArrowForward />}
                    sx={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      py: 2,
                      px: 3,
                      borderRadius: 2,
                      background: themeMode === 'dark'
                        ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                        : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                      '&:hover': {
                        transform: 'translateY(-1px)',
                      }
                    }}
                  >
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        Find Influencers
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        Discover perfect matches for your brand
                      </Typography>
                    </Box>
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    startIcon={<Create />}
                    sx={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      py: 2,
                      px: 3,
                      borderRadius: 2,
                      borderColor: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                      color: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                      '&:hover': {
                        borderColor: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                        backgroundColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.1)' : 'rgba(0, 98, 255, 0.05)',
                        transform: 'translateY(-1px)',
                      }
                    }}
                  >
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        Create Campaign
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        Set up a new influencer campaign
                      </Typography>
                    </Box>
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    startIcon={<Assessment />}
                    sx={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      py: 2,
                      px: 3,
                      borderRadius: 2,
                      borderColor: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                      color: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                      '&:hover': {
                        borderColor: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                        backgroundColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.1)' : 'rgba(0, 98, 255, 0.05)',
                        transform: 'translateY(-1px)',
                      }
                    }}
                  >
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        View Analytics
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        Track campaign performance
                      </Typography>
                    </Box>
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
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
                  transform: 'translateY(-2px)',
                  boxShadow: themeMode === 'dark'
                    ? '0 15px 30px rgba(0, 0, 0, 0.3)'
                    : '0 15px 30px rgba(0, 98, 255, 0.15)',
                }
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                  Recent Activity
                </Typography>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    background: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 98, 255, 0.05)',
                    border: '1px solid',
                    borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.1)' : 'rgba(0, 98, 255, 0.1)',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar
                      sx={{
                        bgcolor: themeMode === 'dark'
                          ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                          : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                        width: 50,
                        height: 50,
                      }}
                    >
                      <CheckCircle />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        Welcome to InfluesCO!
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Your account has been created successfully
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Getting Started Section */}
        <Card
          elevation={themeMode === 'dark' ? 4 : 2}
          sx={{
            background: themeMode === 'dark'
              ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
            border: '1px solid',
            borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
            borderRadius: 3,
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: themeMode === 'dark'
                ? '0 15px 30px rgba(0, 0, 0, 0.3)'
                : '0 15px 30px rgba(0, 98, 255, 0.15)',
            }
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 4, textAlign: 'center' }}>
              Getting Started
            </Typography>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 4 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    background: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.1)' : 'rgba(0, 98, 255, 0.05)',
                    border: '1px solid',
                    borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.2)' : 'rgba(0, 98, 255, 0.1)',
                    borderRadius: 3,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: themeMode === 'dark'
                        ? '0 10px 25px rgba(91, 141, 239, 0.2)'
                        : '0 10px 25px rgba(0, 98, 255, 0.1)',
                    }
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: themeMode === 'dark'
                        ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                        : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                      width: 60,
                      height: 60,
                      mb: 2,
                    }}
                  >
                    <Typography variant="h4">1</Typography>
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Define Your Campaign
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                    Set your campaign goals, target audience, and budget
                  </Typography>
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    background: themeMode === 'dark' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(76, 175, 80, 0.05)',
                    border: '1px solid',
                    borderColor: themeMode === 'dark' ? 'rgba(76, 175, 80, 0.2)' : 'rgba(76, 175, 80, 0.1)',
                    borderRadius: 3,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: themeMode === 'dark'
                        ? '0 10px 25px rgba(76, 175, 80, 0.2)'
                        : '0 10px 25px rgba(76, 175, 80, 0.1)',
                    }
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: themeMode === 'dark'
                        ? 'linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)'
                        : 'linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)',
                      width: 60,
                      height: 60,
                      mb: 2,
                    }}
                  >
                    <Typography variant="h4">2</Typography>
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Find Influencers
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                    Use our AI-powered matching to find perfect creators
                  </Typography>
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    background: themeMode === 'dark' ? 'rgba(156, 39, 176, 0.1)' : 'rgba(156, 39, 176, 0.05)',
                    border: '1px solid',
                    borderColor: themeMode === 'dark' ? 'rgba(156, 39, 176, 0.2)' : 'rgba(156, 39, 176, 0.1)',
                    borderRadius: 3,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: themeMode === 'dark'
                        ? '0 10px 25px rgba(156, 39, 176, 0.2)'
                        : '0 10px 25px rgba(156, 39, 176, 0.1)',
                    }
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: themeMode === 'dark'
                        ? 'linear-gradient(135deg, #9C27B0 0%, #BA68C8 100%)'
                        : 'linear-gradient(135deg, #9C27B0 0%, #BA68C8 100%)',
                      width: 60,
                      height: 60,
                      mb: 2,
                    }}
                  >
                    <Typography variant="h4">3</Typography>
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Launch & Track
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                    Launch campaigns and track performance in real-time
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};
