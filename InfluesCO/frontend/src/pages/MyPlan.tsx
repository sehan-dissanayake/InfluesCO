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
  Upgrade,
  Payment,
  Close,
} from '@mui/icons-material';
import { useThemeContext } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import PayHereService from '../services/payhere';
import type { CustomerData, SubscriptionRequest } from '../services/payhere';
import { api } from '../services/api';

// Plan type definitions
interface Plan {
  id: 'standard' | 'pro';
  name: string;
  price: number;
  period: string;
  description: string;
  features: string[];
  popular?: boolean;
  color?: string;
}

interface UserSubscription {
  id: string;
  plan: 'standard' | 'pro';
  status: 'active' | 'canceled' | 'expired' | 'pending';
  current_period_start: string;
  current_period_end: string;
  trial_end?: string;
  cancel_at_period_end: boolean;
}

const MyPlan: React.FC = () => {
  const { theme } = useThemeContext();
  const { user } = useAuth();
  
  // Check if theme is dark mode
  const isDarkMode = theme === 'dark';
  
  // State management
  const [currentSubscription, setCurrentSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);

  // Customer information state for upgrade
  const [customerInfo, setCustomerInfo] = useState<CustomerData>({
    first_name: user?.full_name?.split(' ')[0] || '',
    last_name: user?.full_name?.split(' ').slice(1).join(' ') || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    country: 'LK'
  });

  // Plan definitions
  const plans: Plan[] = [
    {
      id: 'standard',
      name: 'Standard',
      price: 0,
      period: 'Free',
      description: 'Perfect for getting started with basic influencer insights',
      features: [
        'Search up to 10 influencers per month',
        'Basic influencer profiles',
        'Contact information access',
        'Standard analytics',
        'Email support'
      ],
      color: '#6b7280'
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 2500,
      period: 'per month',
      description: 'Advanced features for serious brand partnerships',
      features: [
        'Unlimited influencer searches',
        'Advanced influencer analytics',
        'Detailed engagement metrics',
        'AI-powered matching algorithm',
        'Campaign performance tracking',
        'Export reports (PDF/CSV)',
        'Priority support',
        'Custom filters and sorting'
      ],
      popular: true,
      color: '#3b82f6'
    }
  ];

  // Load current subscription on component mount
  useEffect(() => {
    const loadSubscription = async () => {
      try {
        setLoading(true);
        const response = await api.get('/payments/subscription/status');
        
        if (response.data) {
          setCurrentSubscription(response.data);
        } else {
          // No subscription found - user is on standard plan
          setCurrentSubscription(null);
        }
      } catch (error: any) {
        console.error('Error loading subscription:', error);
        if (error.response?.status === 404) {
          // No subscription found - user is on standard plan
          setCurrentSubscription(null);
        } else {
          setErrorMessage('Failed to load subscription information');
        }
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadSubscription();
    }
  }, [user]);

  // Handle Pro plan upgrade
  const handleUpgradeToPro = async () => {
    if (!user) {
      setErrorMessage('Please log in to upgrade your plan');
      return;
    }

    // Validate customer information
    if (!customerInfo.first_name || !customerInfo.last_name || !customerInfo.email || !customerInfo.phone) {
      setErrorMessage('Please fill in all required customer information');
      return;
    }

    try {
      setPaymentLoading(true);
      setErrorMessage('');

      // Create subscription request
      const subscriptionRequest: SubscriptionRequest = {
        plan_type: 'pro',
        customer: customerInfo
      };

      // Get auth token
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication token not found');
      }

      // Initialize PayHere payment
      const paymentResult = await PayHereService.startPayment(subscriptionRequest, customerInfo, token);
      
      if (paymentResult.success) {
        setSuccessMessage('Payment initiated successfully! Please complete the payment on PayHere.');
        setUpgradeDialogOpen(false);
        // The webhook will update the subscription status automatically
        // We can reload the subscription after a delay
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        throw new Error(paymentResult.error || 'Payment failed');
      }
    } catch (error) {
      console.error('Error starting payment:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Failed to start payment process');
    } finally {
      setPaymentLoading(false);
    }
  };

  // Handle subscription cancellation
  const handleCancelSubscription = async () => {
    if (!currentSubscription) return;

    try {
      setPaymentLoading(true);
      await api.post(`/payments/subscription/${currentSubscription.id}/cancel`);
      setSuccessMessage('Subscription cancelled successfully');
      // Reload subscription status
      window.location.reload();
    } catch (error: any) {
      console.error('Error cancelling subscription:', error);
      setErrorMessage('Failed to cancel subscription');
    } finally {
      setPaymentLoading(false);
    }
  };

  const getCurrentPlan = (): 'standard' | 'pro' => {
    if (!currentSubscription || currentSubscription.status !== 'active') {
      return 'standard';
    }
    return currentSubscription.plan;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box textAlign="center" mb={4}>
        <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
          Choose Your Plan
        </Typography>
        <Typography variant="h6" color="textSecondary" sx={{ maxWidth: 600, mx: 'auto' }}>
          Select the perfect plan for your influencer marketing needs. Upgrade or downgrade anytime.
        </Typography>
      </Box>

      {/* Current Subscription Status */}
      {currentSubscription && (
        <Paper 
          elevation={2} 
          sx={{ 
            p: 3, 
            mb: 4, 
            background: isDarkMode 
              ? 'linear-gradient(135deg, #1e293b 0%, #334155 100%)'
              : 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            border: '1px solid',
            borderColor: currentSubscription.status === 'active' ? 'success.main' : 'warning.main'
          }}
        >
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box>
              <Typography variant="h6" gutterBottom>
                Current Subscription: {plans.find(p => p.id === currentSubscription.plan)?.name} Plan
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Status: <Chip 
                  label={currentSubscription.status.toUpperCase()} 
                  color={currentSubscription.status === 'active' ? 'success' : 'warning'}
                  size="small"
                />
              </Typography>
              {currentSubscription.status === 'active' && (
                <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                  Next billing: {formatDate(currentSubscription.current_period_end)}
                </Typography>
              )}
              {currentSubscription.cancel_at_period_end && (
                <Typography variant="body2" color="warning.main" sx={{ mt: 1 }}>
                  ⚠️ Subscription will cancel at period end
                </Typography>
              )}
            </Box>
            {currentSubscription.status === 'active' && currentSubscription.plan === 'pro' && (
              <Button
                variant="outlined"
                color="warning"
                onClick={handleCancelSubscription}
                disabled={paymentLoading}
                startIcon={<Close />}
              >
                Cancel Subscription
              </Button>
            )}
          </Box>
        </Paper>
      )}

      {/* Error/Success Messages */}
      {errorMessage && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setErrorMessage('')}>
          {errorMessage}
        </Alert>
      )}
      
      {successMessage && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccessMessage('')}>
          {successMessage}
        </Alert>
      )}

      {/* Plans Grid */}
      <Grid container spacing={4}>
        {plans.map((plan) => {
          const isCurrentPlan = getCurrentPlan() === plan.id;
          const canUpgrade = getCurrentPlan() === 'standard' && plan.id === 'pro';
          
          return (
            <Grid size={{ xs: 12, md: 6 }} key={plan.id}>
              <Card
                elevation={plan.popular ? 6 : 2}
                sx={{
                  height: '100%',
                  position: 'relative',
                  border: isCurrentPlan ? '2px solid' : '1px solid',
                  borderColor: isCurrentPlan ? 'primary.main' : 'divider',
                  transform: plan.popular ? 'scale(1.02)' : 'none',
                  transition: 'all 0.3s ease-in-out',
                  '&:hover': {
                    transform: plan.popular ? 'scale(1.04)' : 'scale(1.02)',
                    boxShadow: 6,
                  },
                  background: isDarkMode
                    ? plan.popular
                      ? 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)'
                      : 'linear-gradient(135deg, #374151 0%, #4b5563 100%)'
                    : plan.popular
                    ? 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)'
                    : 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
                }}
              >
                {plan.popular && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: -10,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      bgcolor: 'warning.main',
                      color: 'warning.contrastText',
                      px: 2,
                      py: 0.5,
                      borderRadius: 1,
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      zIndex: 1,
                    }}
                  >
                    MOST POPULAR
                  </Box>
                )}

                <CardContent sx={{ p: 4, height: '100%', display: 'flex', flexDirection: 'column' }}>
                  {/* Plan Header */}
                  <Box textAlign="center" mb={3}>
                    <Box
                      sx={{
                        width: 60,
                        height: 60,
                        borderRadius: '50%',
                        bgcolor: plan.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mx: 'auto',
                        mb: 2,
                      }}
                    >
                      {plan.id === 'standard' ? (
                        <Star sx={{ color: 'white', fontSize: 30 }} />
                      ) : (
                        <WorkspacePremium sx={{ color: 'white', fontSize: 30 }} />
                      )}
                    </Box>
                    
                    <Typography variant="h4" fontWeight="bold" gutterBottom>
                      {plan.name}
                    </Typography>
                    
                    <Box display="flex" alignItems="baseline" justifyContent="center" mb={1}>
                      <Typography variant="h3" fontWeight="bold" color="primary.main">
                        {plan.price === 0 ? 'Free' : `LKR ${plan.price.toLocaleString()}`}
                      </Typography>
                      {plan.price > 0 && (
                        <Typography variant="body1" color="textSecondary" ml={1}>
                          /{plan.period}
                        </Typography>
                      )}
                    </Box>
                    
                    <Typography variant="body2" color="textSecondary">
                      {plan.description}
                    </Typography>
                  </Box>

                  {/* Features List */}
                  <List dense sx={{ flex: 1 }}>
                    {plan.features.map((feature, index) => (
                      <ListItem key={index} sx={{ px: 0 }}>
                        <ListItemIcon sx={{ minWidth: 30 }}>
                          <Check color="success" fontSize="small" />
                        </ListItemIcon>
                        <ListItemText 
                          primary={feature} 
                          primaryTypographyProps={{ fontSize: '0.9rem' }}
                        />
                      </ListItem>
                    ))}
                  </List>

                  {/* Action Button */}
                  <Box mt={3}>
                    {isCurrentPlan ? (
                      <Button
                        fullWidth
                        variant="contained"
                        disabled
                        sx={{ py: 1.5 }}
                        startIcon={<Check />}
                      >
                        Current Plan
                      </Button>
                    ) : canUpgrade ? (
                      <Button
                        fullWidth
                        variant="contained"
                        color="primary"
                        sx={{ py: 1.5 }}
                        onClick={() => setUpgradeDialogOpen(true)}
                        disabled={paymentLoading}
                        startIcon={<Upgrade />}
                      >
                        {paymentLoading ? 'Processing...' : 'Upgrade to Pro'}
                      </Button>
                    ) : (
                      <Button
                        fullWidth
                        variant="outlined"
                        disabled
                        sx={{ py: 1.5 }}
                      >
                        {plan.id === 'standard' ? 'Downgrade Available' : 'Contact Support'}
                      </Button>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Upgrade Dialog */}
      <Dialog 
        open={upgradeDialogOpen} 
        onClose={() => setUpgradeDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Upgrade to Pro Plan
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary" gutterBottom>
            Please provide your billing information to complete the upgrade.
          </Typography>
          
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                label="First Name"
                value={customerInfo.first_name}
                onChange={(e) => setCustomerInfo({...customerInfo, first_name: e.target.value})}
                required
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                label="Last Name"
                value={customerInfo.last_name}
                onChange={(e) => setCustomerInfo({...customerInfo, last_name: e.target.value})}
                required
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={customerInfo.email}
                onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                required
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Phone Number"
                value={customerInfo.phone}
                onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                required
                placeholder="+94771234567"
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Address"
                value={customerInfo.address}
                onChange={(e) => setCustomerInfo({...customerInfo, address: e.target.value})}
                required
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="City"
                value={customerInfo.city}
                onChange={(e) => setCustomerInfo({...customerInfo, city: e.target.value})}
                required
              />
            </Grid>
          </Grid>

          <Alert severity="info" sx={{ mt: 2 }}>
            You will be redirected to PayHere to complete the payment securely.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUpgradeDialogOpen(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleUpgradeToPro}
            variant="contained"
            disabled={paymentLoading}
            startIcon={paymentLoading ? <CircularProgress size={20} /> : <Payment />}
          >
            {paymentLoading ? 'Processing...' : 'Continue to Payment'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Additional Information */}
      <Paper elevation={1} sx={{ mt: 4, p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Frequently Asked Questions
        </Typography>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="subtitle2" gutterBottom>
              Can I cancel anytime?
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Yes, you can cancel your Pro subscription at any time. You'll continue to have access until the end of your current billing period.
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="subtitle2" gutterBottom>
              What payment methods do you accept?
            </Typography>
            <Typography variant="body2" color="textSecondary">
              We accept all major credit cards, debit cards, and online banking through PayHere, Sri Lanka's leading payment gateway.
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Success/Error Snackbars */}
      <Snackbar
        open={!!errorMessage}
        autoHideDuration={6000}
        onClose={() => setErrorMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="error" onClose={() => setErrorMessage('')}>
          {errorMessage}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!successMessage}
        autoHideDuration={6000}
        onClose={() => setSuccessMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={() => setSuccessMessage('')}>
          {successMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default MyPlan;