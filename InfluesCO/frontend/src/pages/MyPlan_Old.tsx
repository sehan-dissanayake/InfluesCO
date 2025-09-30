import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
} from '@mui/material';
import {
  Check,
  Star,
  WorkspacePremium,
  TrendingUp,
  Support,
  Upgrade,
  Campaign,
  CardMembership,
  Payment,
  Schedule,
  Close,
} from '@mui/icons-material';
import { useThemeContext } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import PayHereService, { CustomerData, SubscriptionRequest, SubscriptionResponse } from '../services/payhere';

const standardFeatures = [
  'Up to 5 influencer searches/month',
  'Basic analytics dashboard',
  'Email support',
  'Standard search filters',
  'Basic export options',
];

const proFeatures = [
  'Unlimited influencer searches',
  'Advanced analytics and insights',
  'Priority customer support',
  'Advanced filtering and targeting',
  'Export all data formats',
  'Campaign management tools',
  'Competitor analysis',
  'Custom branding options',
  'API access',
];

export const MyPlan: React.FC = () => {
  const { theme: themeMode } = useThemeContext();
  const [currentPlan, setCurrentPlan] = useState<'standard' | 'pro'>('standard');

  const handleUpgrade = () => {
    setCurrentPlan('pro');
    // TODO: Implement actual upgrade logic
    console.log('Upgrading to Pro plan...');
  };

  const handleDowngrade = () => {
    setCurrentPlan('standard');
    // TODO: Implement actual downgrade logic
    console.log('Downgrading to Standard plan...');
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
        <Box sx={{ textAlign: 'center', mb: 8, animation: 'fadeIn 0.8s ease-out' }}>
          <Typography
            variant="h2"
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 700,
              background: themeMode === 'dark'
                ? 'linear-gradient(45deg, #ffffff 30%, #e3f2fd 90%)'
                : 'linear-gradient(45deg, #1976d2 30%, #0d47a1 90%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textAlign: 'center',
              mb: 3,
            }}
          >
            Choose Your Plan
          </Typography>
          <Typography
            variant="h5"
            color="text.secondary"
            sx={{
              mb: 4,
              maxWidth: '600px',
              mx: 'auto',
              lineHeight: 1.6,
            }}
          >
            Select the perfect plan to supercharge your influencer marketing campaigns
          </Typography>

          {currentPlan && (
            <Alert 
              severity="success" 
              sx={{ 
                maxWidth: '500px', 
                mx: 'auto', 
                mb: 4,
                '& .MuiAlert-message': {
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }
              }}
            >
              <CardMembership fontSize="small" />
              You are currently on the <strong>{currentPlan === 'standard' ? 'Standard' : 'Pro'}</strong> plan
            </Alert>
          )}
        </Box>

        {/* Pricing Cards */}
        <Grid container spacing={4} justifyContent="center" sx={{ mb: 8 }}>
          {/* Standard Plan */}
          <Grid size={{ xs: 12, md: 6, lg: 5 }}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                border: currentPlan === 'standard' ? '2px solid' : '1px solid',
                borderColor: currentPlan === 'standard' ? 'primary.main' : 'divider',
                borderRadius: 3,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: themeMode === 'dark' 
                    ? '0 20px 40px rgba(0,0,0,0.3)' 
                    : '0 20px 40px rgba(0,0,0,0.1)',
                },
              }}
            >
              {currentPlan === 'standard' && (
                <Chip
                  label="Current Plan"
                  color="primary"
                  size="small"
                  sx={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    fontWeight: 600,
                  }}
                />
              )}
              
              <CardContent sx={{ p: 4, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                  <Star sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                  <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 700 }}>
                    Standard
                  </Typography>
                  <Typography variant="h2" component="div" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    Free
                  </Typography>
                  <Typography color="text.secondary" sx={{ mt: 1 }}>
                    Perfect for getting started
                  </Typography>
                </Box>

                <List sx={{ mb: 3, flexGrow: 1 }}>
                  {standardFeatures.map((feature, index) => (
                    <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <Check sx={{ color: 'success.main', fontSize: 20 }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary={feature}
                        primaryTypographyProps={{ 
                          variant: 'body2',
                          color: 'text.primary'
                        }}
                      />
                    </ListItem>
                  ))}
                </List>

                <Box sx={{ mt: 'auto' }}>
                  <Button
                    fullWidth
                    variant={currentPlan === 'standard' ? 'contained' : 'outlined'}
                    disabled={currentPlan === 'standard'}
                    onClick={handleDowngrade}
                    sx={{
                      py: 1.5,
                      fontWeight: 600,
                      fontSize: '1rem',
                      borderRadius: 2,
                    }}
                  >
                    {currentPlan === 'standard' ? 'Current Plan' : 'Downgrade to Standard'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Pro Plan */}
          <Grid size={{ xs: 12, md: 6, lg: 5 }}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                border: currentPlan === 'pro' ? '2px solid' : '2px solid',
                borderColor: currentPlan === 'pro' ? 'primary.main' : 'primary.main',
                borderRadius: 3,
                background: themeMode === 'dark' 
                  ? 'linear-gradient(135deg, rgba(25, 118, 210, 0.05) 0%, rgba(13, 71, 161, 0.05) 100%)'
                  : 'linear-gradient(135deg, rgba(25, 118, 210, 0.02) 0%, rgba(13, 71, 161, 0.02) 100%)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: themeMode === 'dark' 
                    ? '0 20px 40px rgba(25, 118, 210, 0.2)' 
                    : '0 20px 40px rgba(25, 118, 210, 0.15)',
                },
              }}
            >
              <Chip
                label={currentPlan === 'pro' ? 'Current Plan' : 'Most Popular'}
                color="primary"
                size="small"
                sx={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  fontWeight: 600,
                }}
              />
              
              <CardContent sx={{ p: 4, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                  <WorkspacePremium sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                  <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 700 }}>
                    Pro
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                    <Typography variant="h2" component="div" sx={{ fontWeight: 700, color: 'primary.main' }}>
                      $49
                    </Typography>
                    <Typography color="text.secondary">
                      /month
                    </Typography>
                  </Box>
                  <Typography color="text.secondary" sx={{ mt: 1 }}>
                    For professional marketers
                  </Typography>
                </Box>

                <List sx={{ mb: 3, flexGrow: 1 }}>
                  {proFeatures.map((feature, index) => (
                    <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <Check sx={{ color: 'success.main', fontSize: 20 }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary={feature}
                        primaryTypographyProps={{ 
                          variant: 'body2',
                          color: 'text.primary'
                        }}
                      />
                    </ListItem>
                  ))}
                </List>

                <Box sx={{ mt: 'auto' }}>
                  <Button
                    fullWidth
                    variant="contained"
                    disabled={currentPlan === 'pro'}
                    onClick={handleUpgrade}
                    startIcon={currentPlan !== 'pro' ? <Upgrade /> : undefined}
                    sx={{
                      py: 1.5,
                      fontWeight: 600,
                      fontSize: '1rem',
                      borderRadius: 2,
                      background: currentPlan === 'pro' 
                        ? undefined
                        : 'linear-gradient(45deg, #1976d2 30%, #0d47a1 90%)',
                      '&:hover': currentPlan !== 'pro' ? {
                        background: 'linear-gradient(45deg, #1565c0 30%, #0d47a1 90%)',
                      } : undefined,
                    }}
                  >
                    {currentPlan === 'pro' ? 'Current Plan' : 'Upgrade to Pro'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Features Comparison */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 3,
            backgroundColor: themeMode === 'dark' ? 'grey.900' : 'grey.50',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="h4" component="h2" gutterBottom sx={{ textAlign: 'center', fontWeight: 700, mb: 4 }}>
            Why Choose Pro?
          </Typography>
          
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ textAlign: 'center' }}>
                <TrendingUp sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Advanced Analytics
                </Typography>
                <Typography color="text.secondary" variant="body2">
                  Get detailed insights and performance metrics to optimize your influencer campaigns
                </Typography>
              </Box>
            </Grid>
            
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ textAlign: 'center' }}>
                <Support sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Priority Support
                </Typography>
                <Typography color="text.secondary" variant="body2">
                  Get help when you need it with dedicated support and faster response times
                </Typography>
              </Box>
            </Grid>
            
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ textAlign: 'center' }}>
                <Campaign sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Campaign Management
                </Typography>
                <Typography color="text.secondary" variant="body2">
                  Manage multiple campaigns, track performance, and collaborate with your team
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Box>
  );
};