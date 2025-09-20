import React from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  Chip,
  Avatar,
  Paper,
  useTheme,
} from '@mui/material';
import {
  GpsFixed,
  Analytics,
  Public,
  TrendingUp,
  Insights,
  Speed,
  Support,
  KeyboardArrowRight,
  Verified,
  ThumbUp,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';

const features = [
  {
    icon: <GpsFixed />,
    title: 'Smart Matching',
    description: 'Our advanced algorithms analyze content, engagement, and audience demographics to find influencers that truly align with your brand values and target market.',
  },
  {
    icon: <Analytics />,
    title: 'Data-Driven Insights',
    description: 'Get comprehensive analytics on engagement rates, audience overlap, content performance, and ROI predictions to make informed marketing decisions.',
  },
  {
    icon: <Public />,
    title: 'Sri Lankan Focus',
    description: 'Specialized database of Sri Lankan YouTube creators with deep local market insights, cultural understanding, and regional engagement patterns.',
  },
];

const stats = [
  { value: '10K+', label: 'Active Influencers', icon: <TrendingUp /> },
  { value: '500+', label: 'Successful Campaigns', icon: <Insights /> },
  { value: '95%', label: 'Client Satisfaction', icon: <Speed /> },
  { value: '24/7', label: 'Support Available', icon: <Support /> },
];

export const Home: React.FC = () => {
  const { user } = useAuth();
  const theme = useTheme();
  const { theme: themeMode } = useThemeContext();

  if (user) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box
          sx={{
            textAlign: 'center',
            mb: 6,
            position: 'relative',
            '&::after': {
              content: '""',
              position: 'absolute',
              top: '0%',
              right: '10%',
              width: '50%',
              height: '100%',
              background: themeMode === 'dark'
                ? 'radial-gradient(circle, rgba(91, 141, 239, 0.1) 0%, rgba(91, 141, 239, 0) 70%)'
                : 'radial-gradient(circle, rgba(0, 98, 255, 0.05) 0%, rgba(0, 98, 255, 0) 70%)',
              zIndex: 0,
              pointerEvents: 'none',
            }
          }}
        >
          <Typography
            variant="h2"
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 'bold',
              animation: 'fadeIn 0.8s ease-out',
              position: 'relative',
              zIndex: 1,
            }}
          >
            Welcome back to{' '}
            <Typography
              component="span"
              variant="h2"
              sx={{
                fontWeight: 'bold',
                background: themeMode === 'dark'
                  ? 'linear-gradient(90deg, #5B8DEF 0%, #8DB5FF 100%)'
                  : 'linear-gradient(90deg, #0062FF 0%, #5B8DEF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                textShadow: themeMode === 'dark'
                  ? '0 0 30px rgba(91, 141, 239, 0.3)'
                  : '0 0 30px rgba(0, 98, 255, 0.1)',
              }}
            >
              InfluesCO
            </Typography>
            !
          </Typography>
          <Typography
            variant="h5"
            color="text.secondary"
            sx={{
              maxWidth: 700,
              mx: 'auto',
              mb: 6,
              animation: 'fadeIn 0.8s ease-out 0.2s both',
              position: 'relative',
              zIndex: 1,
              lineHeight: 1.6,
            }}
          >
            Your data-driven platform for finding ideal YouTube influencers in Sri Lanka
          </Typography>
          
          <Paper
            elevation={4}
            sx={{
              p: 5,
              maxWidth: 450,
              mx: 'auto',
              borderRadius: 4,
              background: themeMode === 'dark'
                ? 'linear-gradient(135deg, rgba(91, 141, 239, 0.9) 0%, rgba(99, 102, 241, 0.8) 100%)'
                : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
              color: 'white',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: themeMode === 'dark'
                ? '0 10px 40px rgba(91, 141, 239, 0.3)'
                : '0 10px 40px rgba(0, 98, 255, 0.2)',
              animation: 'scaleIn 0.5s ease-out 0.4s both',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '100%',
                background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0) 100%)',
                transform: 'translateX(-100%)',
                animation: 'shimmer 3s infinite',
              }
            }}
          >
            <Avatar
              sx={{
                background: 'rgba(255, 255, 255, 0.9)',
                color: 'primary.dark',
                mx: 'auto',
                mb: 3,
                width: 80,
                height: 80,
                boxShadow: '0 0 0 8px rgba(255, 255, 255, 0.1)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'scale(1.05)',
                  boxShadow: '0 0 0 12px rgba(255, 255, 255, 0.15)',
                }
              }}
            >
              {user.full_name.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="h6" gutterBottom>
              {user.full_name}
            </Typography>
            <Box sx={{ mb: 3 }}>
              <Chip
                label={user.role.toUpperCase()}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  fontWeight: 'bold',
                  py: 1,
                  px: 1.5,
                  borderRadius: 3,
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.3)',
                  }
                }}
              />
            </Box>
            <Box sx={{ position: 'relative', zIndex: 1 }}>
              {user.role === 'brand' && (
                <Button
                  component={Link}
                  to="/brand/dashboard"
                  variant="contained"
                  size="large"
                  sx={{
                    bgcolor: 'white',
                    color: 'primary.main',
                    textTransform: 'none',
                    px: 4,
                    py: 1.5,
                    borderRadius: 3,
                    fontWeight: 600,
                    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      bgcolor: 'grey.100',
                      transform: 'translateY(-3px)',
                      boxShadow: '0 8px 20px rgba(0, 0, 0, 0.15)',
                    }
                  }}
                >
                  Go to Dashboard
                </Button>
              )}
              {user.role === 'admin' && (
                <Button
                  component={Link}
                  to="/admin/dashboard"
                  variant="contained"
                  size="large"
                  sx={{
                    bgcolor: 'white',
                    color: 'primary.main',
                    textTransform: 'none',
                    px: 4,
                    py: 1.5,
                    borderRadius: 3,
                    fontWeight: 600,
                    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      bgcolor: 'grey.100',
                      transform: 'translateY(-3px)',
                      boxShadow: '0 8px 20px rgba(0, 0, 0, 0.15)',
                    }
                  }}
                >
                  Go to Admin Panel
                </Button>
              )}
            </Box>
          </Paper>
        </Box>
      </Container>
    );
  }

  return (
    <Box sx={{ overflow: 'hidden', position: 'relative' }}>
      {/* Background Decorations */}
      <Box sx={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: '50%',
        height: '100%',
        background: themeMode === 'dark'
          ? 'radial-gradient(circle at 70% 20%, rgba(91, 141, 239, 0.1) 0%, rgba(91, 141, 239, 0) 50%)'
          : 'radial-gradient(circle at 70% 20%, rgba(0, 98, 255, 0.05) 0%, rgba(0, 98, 255, 0) 50%)',
        zIndex: 0,
        pointerEvents: 'none',
      }} />
      
      <Box sx={{
        position: 'absolute',
        bottom: '10%',
        left: '5%',
        width: '40%',
        height: '60%',
        background: themeMode === 'dark'
          ? 'radial-gradient(circle at 30% 70%, rgba(99, 102, 241, 0.08) 0%, rgba(99, 102, 241, 0) 50%)'
          : 'radial-gradient(circle at 30% 70%, rgba(99, 102, 241, 0.04) 0%, rgba(99, 102, 241, 0) 50%)',
        zIndex: 0,
        pointerEvents: 'none',
      }} />

      {/* Hero Section */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 }, position: 'relative', zIndex: 1 }}>
        <Box sx={{
          textAlign: 'center',
          mb: { xs: 8, md: 12 },
          animation: 'fadeIn 0.8s ease-out',
        }}>
          <Typography
            variant="h1"
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 'bold',
              fontSize: { xs: '2.5rem', md: '4.5rem' },
              lineHeight: 1.1,
              mb: 3,
              maxWidth: '900px',
              mx: 'auto',
              position: 'relative',
            }}
          >
            Find Perfect YouTube Influencers{' '}
            <Typography
              component="span"
              variant="h1"
              sx={{
                fontSize: 'inherit',
                fontWeight: 'inherit',
                position: 'relative',
                background: themeMode === 'dark'
                  ? 'linear-gradient(90deg, #5B8DEF 0%, #8DB5FF 100%)'
                  : 'linear-gradient(90deg, #0062FF 0%, #5B8DEF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                display: 'inline-block',
                textShadow: themeMode === 'dark'
                  ? '0 0 30px rgba(91, 141, 239, 0.3)'
                  : '0 0 30px rgba(0, 98, 255, 0.1)',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: 0,
                  left: '5%',
                  width: '90%',
                  height: '4px',
                  background: themeMode === 'dark'
                    ? 'linear-gradient(90deg, rgba(91, 141, 239, 0) 0%, rgba(91, 141, 239, 0.8) 50%, rgba(91, 141, 239, 0) 100%)'
                    : 'linear-gradient(90deg, rgba(0, 98, 255, 0) 0%, rgba(0, 98, 255, 0.5) 50%, rgba(0, 98, 255, 0) 100%)',
                  borderRadius: '2px',
                }
              }}
            >
              in Sri Lanka
            </Typography>
          </Typography>
          
          <Typography
            variant="h5"
            color="text.secondary"
            sx={{
              maxWidth: 800,
              mx: 'auto',
              mb: 8,
              lineHeight: 1.8,
              animation: 'fadeIn 0.8s ease-out 0.2s both',
              fontSize: { xs: '1.1rem', md: '1.25rem' },
            }}
          >
            InfluesCO is a data-driven platform designed to help marketers in Sri Lanka
            find the <Box component="span" sx={{ fontWeight: 'bold', color: themeMode === 'dark' ? 'primary.light' : 'primary.main' }}>ideal YouTube influencers</Box> for their brand campaigns.
            Move beyond simple popularity metrics to find the <Box component="span" sx={{ fontWeight: 'bold', color: themeMode === 'dark' ? 'secondary.light' : 'secondary.main' }}>perfect fit</Box>.
          </Typography>

          <Box sx={{
            display: 'flex',
            gap: 3,
            justifyContent: 'center',
            flexWrap: 'wrap',
            animation: 'fadeIn 0.8s ease-out 0.4s both',
          }}>
            <Button
              component={Link}
              to="/brand/register"
              variant="contained"
              size="large"
              endIcon={<KeyboardArrowRight />}
              sx={{
                textTransform: 'none',
                px: 5,
                py: 1.8,
                fontSize: '1.1rem',
                borderRadius: 3,
                fontWeight: 600,
                background: themeMode === 'dark'
                  ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                  : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                boxShadow: themeMode === 'dark'
                  ? '0 10px 25px rgba(91, 141, 239, 0.3)'
                  : '0 10px 25px rgba(0, 98, 255, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: themeMode === 'dark'
                    ? '0 15px 35px rgba(91, 141, 239, 0.4)'
                    : '0 15px 35px rgba(0, 98, 255, 0.3)',
                }
              }}
            >
              Get Started Free
            </Button>
            <Button
              component={Link}
              to="/brand/login"
              variant="outlined"
              size="large"
              sx={{
                textTransform: 'none',
                px: 5,
                py: 1.8,
                fontSize: '1.1rem',
                borderRadius: 3,
                fontWeight: 600,
                borderWidth: '2px',
                borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.5)' : 'rgba(0, 98, 255, 0.5)',
                color: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  borderWidth: '2px',
                  borderColor: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                  backgroundColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.1)' : 'rgba(0, 98, 255, 0.05)',
                }
              }}
            >
              Sign In
            </Button>
          </Box>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 4,
              animation: 'fadeIn 0.8s ease-out 0.6s both',
              fontSize: '0.95rem',
            }}
          >
            Already an admin?{' '}
            <Link to="/admin/login" style={{ color: theme.palette.primary.main }}>
              Admin Login
            </Link>
          </Typography>
        </Box>

        {/* Features Section */}
        <Box
          sx={{
            position: 'relative',
            py: 4,
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              width: '100px',
              height: '3px',
              background: themeMode === 'dark'
                ? 'linear-gradient(90deg, rgba(91, 141, 239, 0), rgba(91, 141, 239, 0.8), rgba(91, 141, 239, 0))'
                : 'linear-gradient(90deg, rgba(0, 98, 255, 0), rgba(0, 98, 255, 0.5), rgba(0, 98, 255, 0))',
              borderRadius: '3px',
            }
          }}
        >
          <Typography
            variant="h3"
            align="center"
            gutterBottom
            sx={{
              fontWeight: 'bold',
              mb: 7,
              animation: 'fadeIn 0.8s ease-out',
            }}
          >
            How InfluesCO
            <Box
              component="span"
              sx={{
                ml: 1,
                background: themeMode === 'dark'
                  ? 'linear-gradient(90deg, #5B8DEF 0%, #8DB5FF 100%)'
                  : 'linear-gradient(90deg, #0062FF 0%, #5B8DEF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Works
            </Box>
          </Typography>
          
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: { xs: 5, md: 6 },
            mb: { xs: 10, md: 12 },
          }}>
          {features.map((feature, index) => (
            <Card 
              key={index}
              elevation={0}
              sx={{
                height: '100%',
                background: themeMode === 'dark' ? 'rgba(28, 33, 70, 0.7)' : 'rgba(255, 255, 255, 0.9)',
                border: '1px solid',
                borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.2)' : 'rgba(0, 98, 255, 0.1)',
                borderRadius: 4,
                transition: 'all 0.3s ease-in-out',
                animation: `fadeIn 0.8s ease-out ${0.2 + index * 0.2}s both`,
                backdropFilter: 'blur(10px)',
                boxShadow: themeMode === 'dark'
                  ? '0 10px 30px rgba(0, 0, 0, 0.2)'
                  : '0 10px 30px rgba(0, 98, 255, 0.1)',
                overflow: 'hidden',
                position: 'relative',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: themeMode === 'dark'
                    ? '0 20px 40px rgba(0, 0, 0, 0.3)'
                    : '0 20px 40px rgba(0, 98, 255, 0.15)',
                  borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.4)' : 'rgba(0, 98, 255, 0.2)',
                  '& .MuiAvatar-root': {
                    transform: 'scale(1.1)',
                    boxShadow: themeMode === 'dark'
                      ? '0 0 0 8px rgba(91, 141, 239, 0.2)'
                      : '0 0 0 8px rgba(0, 98, 255, 0.1)',
                  }
                },
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '100%',
                  background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0) 100%)',
                  transform: 'translateX(-100%)',
                  animation: `shimmer 3s infinite ${index * 1}s`,
                }
              }}
            >
              <CardContent sx={{ p: 4, textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Avatar
                  sx={{
                    background: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                    width: 80,
                    height: 80,
                    mx: 'auto',
                    mb: 3,
                    boxShadow: themeMode === 'dark'
                      ? '0 0 0 6px rgba(91, 141, 239, 0.15)'
                      : '0 0 0 6px rgba(0, 98, 255, 0.08)',
                    transition: 'all 0.3s ease',
                  }}
                  className="MuiAvatar-root"
                >
                  {feature.icon}
                </Avatar>
                <Typography
                  variant="h4"
                  component="h3"
                  gutterBottom
                  sx={{
                    fontWeight: 'bold',
                    mb: 2,
                    color: themeMode === 'dark' ? 'white' : 'text.primary',
                  }}
                >
                  {feature.title}
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: themeMode === 'dark' ? 'grey.300' : 'text.secondary',
                    lineHeight: 1.8,
                    flexGrow: 1,
                    mb: 3,
                  }}
                >
                  {feature.description}
                </Typography>
                <Box sx={{ mt: 'auto' }}>
                  <Button
                    variant="text"
                    color="primary"
                    endIcon={<KeyboardArrowRight />}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 600,
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        background: 'transparent',
                        transform: 'translateX(5px)',
                      }
                    }}
                  >
                    Learn more
                  </Button>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>

        </Box>

        {/* Stats Section */}
        <Paper
          elevation={0}
          sx={{
            py: 8,
            px: { xs: 4, md: 6 },
            background: themeMode === 'dark'
              ? 'linear-gradient(135deg, rgba(91, 141, 239, 0.15) 0%, rgba(99, 102, 241, 0.1) 100%)'
              : 'linear-gradient(135deg, rgba(0, 98, 255, 0.05) 0%, rgba(99, 102, 241, 0.05) 100%)',
            color: themeMode === 'dark' ? 'white' : 'text.primary',
            borderRadius: 6,
            border: '1px solid',
            borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.2)' : 'rgba(0, 98, 255, 0.1)',
            position: 'relative',
            overflow: 'hidden',
            animation: 'fadeIn 0.8s ease-out',
            backdropFilter: 'blur(10px)',
            mb: { xs: 10, md: 12 },
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '100%',
              background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0) 100%)',
              transform: 'translateX(-100%)',
              animation: 'shimmer 5s infinite',
            }
          }}
        >
          <Typography
            variant="h3"
            align="center"
            gutterBottom
            sx={{
              fontWeight: 'bold',
              mb: 6,
              background: themeMode === 'dark'
                ? 'linear-gradient(90deg, #FFFFFF 0%, #A9B5E0 100%)'
                : 'linear-gradient(90deg, #15173F 0%, #5D6785 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Trusted by Industry Leaders
          </Typography>
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: { xs: 5, md: 6 }
          }}>
            {stats.map((stat, index) => (
              <Box
                key={index}
                sx={{
                  textAlign: 'center',
                  animation: `fadeIn 0.8s ease-out ${0.2 + index * 0.15}s both`,
                }}
              >
                <Avatar
                  sx={{
                    bgcolor: themeMode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0, 98, 255, 0.08)',
                    color: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                    width: 70,
                    height: 70,
                    mx: 'auto',
                    mb: 3,
                    boxShadow: themeMode === 'dark'
                      ? '0 0 0 6px rgba(255, 255, 255, 0.05)'
                      : '0 0 0 6px rgba(0, 98, 255, 0.03)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'scale(1.1) translateY(-5px)',
                      bgcolor: themeMode === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0, 98, 255, 0.12)',
                    }
                  }}
                >
                  {stat.icon}
                </Avatar>
                <Typography
                  variant="h2"
                  component="div"
                  sx={{
                    fontWeight: 'bold',
                    mb: 1,
                    color: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                    fontSize: { xs: '2.5rem', md: '3.5rem' },
                  }}
                >
                  {stat.value}
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    color: themeMode === 'dark' ? 'grey.300' : 'text.secondary',
                    fontWeight: 500,
                  }}
                >
                  {stat.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Paper>

        {/* CTA Section */}
        <Box sx={{ textAlign: 'center', mt: { xs: 8, md: 10 }, animation: 'fadeIn 0.8s ease-out' }}>
          <Paper
            elevation={themeMode === 'dark' ? 4 : 2}
            sx={{
              p: { xs: 5, md: 8 },
              borderRadius: 6,
              background: themeMode === 'dark'
                ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
              border: '1px solid',
              borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: themeMode === 'dark'
                ? '0 20px 40px rgba(0, 0, 0, 0.2)'
                : '0 20px 40px rgba(0, 98, 255, 0.1)',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: '300px',
                height: '300px',
                background: themeMode === 'dark'
                  ? 'radial-gradient(circle, rgba(91, 141, 239, 0.08) 0%, rgba(91, 141, 239, 0) 70%)'
                  : 'radial-gradient(circle, rgba(0, 98, 255, 0.04) 0%, rgba(0, 98, 255, 0) 70%)',
                zIndex: 0,
                pointerEvents: 'none',
              }}
            />
            
            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <ThumbUp
                sx={{
                  fontSize: 80,
                  color: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                  mb: 3,
                  opacity: 0.9,
                  filter: themeMode === 'dark'
                    ? 'drop-shadow(0 0 10px rgba(91, 141, 239, 0.5))'
                    : 'drop-shadow(0 0 15px rgba(0, 98, 255, 0.2))',
                }}
              />
              <Typography
                variant="h3"
                gutterBottom
                sx={{
                  fontWeight: 'bold',
                  mb: 2
                }}
              >
                Ready to Transform Your Marketing?
              </Typography>
              <Typography
                variant="h6"
                color="text.secondary"
                sx={{
                  mb: 5,
                  maxWidth: 700,
                  mx: 'auto',
                  lineHeight: 1.7,
                }}
              >
                Join hundreds of successful brands who have discovered their
                <Box
                  component="span"
                  sx={{
                    fontWeight: 'bold',
                    color: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                    mx: 1,
                  }}
                >
                  perfect influencer matches
                </Box>
                through our platform.
              </Typography>
              
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  component={Link}
                  to="/brand/register"
                  variant="contained"
                  size="large"
                  endIcon={<Verified />}
                  sx={{
                    textTransform: 'none',
                    px: 6,
                    py: 2,
                    fontSize: '1.2rem',
                    borderRadius: 3,
                    fontWeight: 600,
                    boxShadow: themeMode === 'dark'
                      ? '0 10px 25px rgba(91, 141, 239, 0.3)'
                      : '0 10px 25px rgba(0, 98, 255, 0.2)',
                    background: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-3px)',
                      boxShadow: themeMode === 'dark'
                        ? '0 15px 35px rgba(91, 141, 239, 0.4)'
                        : '0 15px 35px rgba(0, 98, 255, 0.3)',
                    }
                  }}
                >
                  Start Your Free Trial
                </Button>
                
                <Button
                  component={Link}
                  to="/brand/login"
                  variant="outlined"
                  size="large"
                  sx={{
                    textTransform: 'none',
                    px: 6,
                    py: 2,
                    fontSize: '1.2rem',
                    borderRadius: 3,
                    fontWeight: 600,
                    borderWidth: '2px',
                    borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.4)' : 'rgba(0, 98, 255, 0.3)',
                    color: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-3px)',
                      borderWidth: '2px',
                      borderColor: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                      backgroundColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.1)' : 'rgba(0, 98, 255, 0.05)',
                    }
                  }}
                >
                  Learn More
                </Button>
              </Box>
              
              <Typography variant="body2" sx={{ mt: 4, color: themeMode === 'dark' ? 'grey.400' : 'text.secondary' }}>
                No credit card required • Free 14-day trial • Cancel anytime
              </Typography>
            </Box>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
};
