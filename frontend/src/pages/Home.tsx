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
  Security,
  Support,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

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

  if (user) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h2" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
            Welcome back to{' '}
            <Typography component="span" variant="h2" color="primary" sx={{ fontWeight: 'bold' }}>
              InfluesCO
            </Typography>
            !
          </Typography>
          <Typography variant="h5" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto', mb: 4 }}>
            Your data-driven platform for finding ideal YouTube influencers in Sri Lanka
          </Typography>
          
          <Paper 
            elevation={3} 
            sx={{ 
              p: 4, 
              maxWidth: 400, 
              mx: 'auto',
              background: `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 100%)`,
              color: 'white',
              textAlign: 'center'
            }}
          >
            <Avatar sx={{ bgcolor: 'white', color: 'primary.main', mx: 'auto', mb: 2, width: 64, height: 64 }}>
              {user.full_name.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="h6" gutterBottom>
              {user.full_name}
            </Typography>
            <Chip 
              label={user.role.toUpperCase()} 
              sx={{ 
                bgcolor: 'rgba(255,255,255,0.2)', 
                color: 'white',
                fontWeight: 'bold',
                mb: 3
              }} 
            />
            <Box>
              {user.role === 'brand' && (
                <Button
                  component={Link}
                  to="/brand/dashboard"
                  variant="contained"
                  size="large"
                  sx={{ 
                    bgcolor: 'white',
                    color: 'primary.main',
                    '&:hover': { bgcolor: 'grey.100' },
                    textTransform: 'none',
                    px: 4,
                    py: 1.5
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
                    '&:hover': { bgcolor: 'grey.100' },
                    textTransform: 'none',
                    px: 4,
                    py: 1.5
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
    <Box>
      {/* Hero Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography 
            variant="h1" 
            component="h1" 
            gutterBottom 
            sx={{ 
              fontWeight: 'bold',
              fontSize: { xs: '2.5rem', md: '4rem' },
              lineHeight: 1.2,
              mb: 3
            }}
          >
            Find Perfect YouTube Influencers{' '}
            <Typography 
              component="span" 
              variant="h1" 
              color="primary" 
              sx={{ 
                fontSize: 'inherit',
                fontWeight: 'inherit'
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
              mb: 6,
              lineHeight: 1.6
            }}
          >
            InfluesCO is a data-driven platform designed to help marketers in Sri Lanka 
            find the ideal YouTube influencers for their brand campaigns. Move beyond 
            simple popularity metrics to find the perfect fit.
          </Typography>

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              component={Link}
              to="/brand/register"
              variant="contained"
              size="large"
              sx={{ 
                textTransform: 'none',
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                borderRadius: 2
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
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                borderRadius: 2
              }}
            >
              Sign In
            </Button>
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
            Already an admin?{' '}
            <Link to="/admin/login" style={{ color: theme.palette.primary.main }}>
              Admin Login
            </Link>
          </Typography>
        </Box>

        {/* Features Section */}
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gap: 4,
          mb: 8 
        }}>
          {features.map((feature, index) => (
            <Card 
              key={index}
              elevation={2} 
              sx={{ 
                height: '100%',
                transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.shadows[8]
                }
              }}
            >
              <CardContent sx={{ p: 4, textAlign: 'center' }}>
                <Avatar
                  sx={{
                    bgcolor: 'primary.main',
                    width: 64,
                    height: 64,
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  {feature.icon}
                </Avatar>
                <Typography variant="h5" component="h3" gutterBottom sx={{ fontWeight: 'bold' }}>
                  {feature.title}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                  {feature.description}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* Stats Section */}
        <Paper 
          elevation={4}
          sx={{ 
            py: 6, 
            px: 4,
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
            color: 'white',
            borderRadius: 3
          }}
        >
          <Typography variant="h4" align="center" gutterBottom sx={{ fontWeight: 'bold', mb: 4 }}>
            Trusted by Industry Leaders
          </Typography>
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: 4
          }}>
            {stats.map((stat, index) => (
              <Box key={index} sx={{ textAlign: 'center' }}>
                <Avatar
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.2)',
                    width: 56,
                    height: 56,
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  {stat.icon}
                </Avatar>
                <Typography variant="h3" component="div" sx={{ fontWeight: 'bold', mb: 1 }}>
                  {stat.value}
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9 }}>
                  {stat.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Paper>

        {/* CTA Section */}
        <Box sx={{ textAlign: 'center', mt: 8 }}>
          <Paper elevation={2} sx={{ p: 6, borderRadius: 3 }}>
            <Security sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
              Ready to Transform Your Marketing?
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
              Join hundreds of successful brands who have discovered their perfect influencer matches through our platform.
            </Typography>
            <Button
              component={Link}
              to="/brand/register"
              variant="contained"
              size="large"
              sx={{ 
                textTransform: 'none',
                px: 6,
                py: 2,
                fontSize: '1.2rem',
                borderRadius: 3,
                boxShadow: theme.shadows[4]
              }}
            >
              Start Your Free Trial
            </Button>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
};
