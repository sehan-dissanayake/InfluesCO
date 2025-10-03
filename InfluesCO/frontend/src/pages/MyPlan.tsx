import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  LinearProgress,
  Divider,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  CreditCard,
  History,
  Analytics,
  Download,
  Refresh,
  InfoOutlined,
  CheckCircle,
  Warning,
  Error as ErrorIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import PayHereService from '../services/payhere';
import { api } from '../services/api';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`subscription-tabpanel-${index}`}
      aria-labelledby={`subscription-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface PaymentHistoryItem {
  id: string;
  payment_id: string;
  order_id: string;
  subscription_id?: string;
  amount: number;
  currency: string;
  status: string;
  status_message?: string;
  date: string;
  payment_method?: any;
  verified: boolean;
  recurring: boolean;
}

interface SubscriptionAnalytics {
  has_subscription: boolean;
  plan_type: string;
  subscription?: {
    id: string;
    plan_type: string;
    status: string;
    amount: number;
    currency: string;
    recurrence: string;
    created_date: string;
    next_billing_date?: string;
    cancel_at_period_end: boolean;
  };
  analytics?: {
    total_payments: number;
    total_amount_paid: number;
    installments_paid: number;
    days_since_last_payment?: number;
    subscription_age_days?: number;
  };
  recent_payments?: Array<{
    payment_id: string;
    amount: number;
    date: string;
    status: string;
  }>;
}

const MyPlan: React.FC = () => {
  const { user } = useAuth();
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistoryItem[]>([]);
  const [subscriptionAnalytics, setSubscriptionAnalytics] = useState<SubscriptionAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      await Promise.all([
        loadPaymentHistory(),
        loadSubscriptionAnalytics()
      ]);
    } catch (error) {
      console.error('Failed to load data:', error);
      setError('Failed to load subscription data');
    } finally {
      setLoading(false);
    }
  };

  const loadPaymentHistory = async () => {
    try {
      const response = await api.get('/payments/history?limit=50');
      setPaymentHistory(response.data.payments || []);
    } catch (error) {
      console.error('Failed to load payment history:', error);
    }
  };

  const loadSubscriptionAnalytics = async () => {
    try {
      const response = await api.get('/payments/subscription/analytics');
      console.log('Subscription analytics response:', response.data); // Debug log
      setSubscriptionAnalytics(response.data);
      
      // No need to set currentPlan state since we use getCurrentPlan() helper
    } catch (error) {
      console.error('Failed to load subscription analytics:', error);
      // No need to set currentPlan state since we use getCurrentPlan() helper
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleUpgradeClick = () => {
    if (getCurrentPlan() === 'pro') {
      setError('You are already on the Pro plan');
      return;
    }
    setShowUpgradeDialog(true);
  };

  const handleSubscriptionToggle = async (pause: boolean) => {
    try {
      setLoading(true);
      const endpoint = pause ? '/payments/subscription/pause' : '/payments/subscription/resume';
      await api.post(endpoint);
      
      // Refresh data to get updated status
      await loadSubscriptionAnalytics();
      
      setError('');
    } catch (error: any) {
      setError(error.response?.data?.detail || `Failed to ${pause ? 'pause' : 'resume'} subscription`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async () => {
    setIsUpgrading(true);
    setError('');
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const customerData = {
        first_name: user?.full_name?.split(' ')[0] || 'User',
        last_name: user?.full_name?.split(' ').slice(1).join(' ') || '',
        email: user?.email || '',
        phone: '',
        address: '',
        city: '',
        country: 'Sri Lanka'
      };
      
      const subscriptionRequest = {
        plan_type: 'pro' as const,
        customer: customerData
      };
      
      const paymentResult = await PayHereService.startPayment(subscriptionRequest, customerData, token);
      
      if (paymentResult.success) {
        setShowUpgradeDialog(false);
        // Immediately refresh data and then again after a delay
        await loadData();
        setTimeout(async () => {
          await loadData();
        }, 3000);
      } else {
        throw new Error(paymentResult.error || 'Payment failed');
      }
      
    } catch (error: any) {
      console.error('Payment failed:', error);
      setError(error.message || 'Payment failed. Please try again.');
    } finally {
      setIsUpgrading(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  // Helper function to get current plan with fallback logic
  const getCurrentPlan = () => {
    // Check if we have subscription analytics data
    if (subscriptionAnalytics?.has_subscription && subscriptionAnalytics?.subscription) {
      console.log('Subscription data:', subscriptionAnalytics.subscription); // Debug log
      const planType = subscriptionAnalytics.subscription.plan_type.toLowerCase();
      
      // Handle both "PaymentPlan.PRO" and "pro" formats
      if (planType.includes('pro')) {
        return 'pro';
      } else if (planType.includes('standard')) {
        return 'standard';
      }
      
      // Default fallback
      return 'standard';
    }
    console.log('No subscription found, defaulting to standard'); // Debug log
    return 'standard';
  };

  const getStatusChip = (status: string, verified?: boolean) => {
    let color: 'success' | 'warning' | 'error' | 'default' = 'default';
    let icon: React.ReactElement | undefined = undefined;
    
    if (status === '2' || status === 'completed') {
      color = 'success';
      icon = <CheckCircle fontSize="small" />;
    } else if (status === '0' || status === 'pending') {
      color = 'warning';
      icon = <Warning fontSize="small" />;
    } else if (status === '-1' || status === 'failed') {
      color = 'error';
      icon = <ErrorIcon fontSize="small" />;
    }
    
    return (
      <Chip
        label={status === '2' ? 'Success' : status === '0' ? 'Pending' : status === '-1' ? 'Failed' : status}
        color={color}
        variant={verified ? 'filled' : 'outlined'}
        size="small"
        icon={icon}
      />
    );
  };

  const exportPaymentHistory = () => {
    const csvContent = [
      ['Date', 'Payment ID', 'Amount', 'Status', 'Verified', 'Type'].join(','),
      ...paymentHistory.map(payment => [
        formatDate(payment.date),
        payment.payment_id,
        `${payment.amount} ${payment.currency}`,
        payment.status,
        payment.verified ? 'Yes' : 'No',
        payment.recurring ? 'Recurring' : 'One-time'
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payment-history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          Subscription Management
        </Typography>
        <Button
          startIcon={refreshing ? <LinearProgress /> : <Refresh />}
          onClick={handleRefresh}
          disabled={refreshing}
          variant="outlined"
        >
          Refresh
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Current Plan" icon={<CreditCard />} />
          <Tab label="Payment History" icon={<History />} />
          <Tab label="Analytics" icon={<Analytics />} />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        {/* Current Plan Tab */}
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="h6" fontWeight="bold">
                    Current Plan
                  </Typography>
                  <Chip 
                    label={getCurrentPlan() === 'pro' ? 'PRO' : 'STANDARD'} 
                    color={getCurrentPlan() === 'pro' ? 'primary' : 'default'}
                    variant="filled"
                  />
                </Box>
                
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  {getCurrentPlan() === 'pro' 
                    ? 'You have full access to all InfluesCO features' 
                    : 'Limited access with basic features'
                  }
                </Typography>
                
                <Typography variant="h4" fontWeight="bold" color="primary" sx={{ my: 2 }}>
                  {getCurrentPlan() === 'pro' ? 'LKR 2,500/month' : 'Free'}
                </Typography>
                
                {getCurrentPlan() === 'standard' && !subscriptionAnalytics?.has_subscription ? (
                  <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    onClick={handleUpgradeClick}
                    disabled={isUpgrading}
                    sx={{ mt: 2 }}
                  >
                    Upgrade to Pro
                  </Button>
                ) : (
                  subscriptionAnalytics?.subscription && (
                    <Box sx={{ mt: 2 }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={!subscriptionAnalytics.subscription.cancel_at_period_end}
                            onChange={(e) => handleSubscriptionToggle(!e.target.checked)}
                            disabled={loading}
                          />
                        }
                        label={
                          subscriptionAnalytics.subscription.cancel_at_period_end
                            ? "Auto-renewal paused"
                            : "Auto-renewal active"
                        }
                      />
                      {subscriptionAnalytics.subscription.cancel_at_period_end && (
                        <Alert severity="warning" sx={{ mt: 1 }}>
                          Your subscription will not renew after the current billing period ends.
                        </Alert>
                      )}
                    </Box>
                  )
                )}
              </CardContent>
            </Card>
          </Grid>
          
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Plan Features
                </Typography>
                <Box component="ul" sx={{ pl: 2 }}>
                  <Typography component="li" variant="body2" gutterBottom>
                    {getCurrentPlan() === 'pro' ? '✅' : '❌'} Advanced Analytics
                  </Typography>
                  <Typography component="li" variant="body2" gutterBottom>
                    {getCurrentPlan() === 'pro' ? '✅' : '❌'} Unlimited Searches
                  </Typography>
                  <Typography component="li" variant="body2" gutterBottom>
                    {getCurrentPlan() === 'pro' ? '✅' : '❌'} Priority Support
                  </Typography>
                  <Typography component="li" variant="body2" gutterBottom>
                    {getCurrentPlan() === 'pro' ? '✅' : '❌'} Export Reports
                  </Typography>
                  <Typography component="li" variant="body2" gutterBottom>
                    ✅ Basic Influencer Search
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        {/* Payment History Tab */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" fontWeight="bold">
            Payment History
          </Typography>
          <Button
            startIcon={<Download />}
            onClick={exportPaymentHistory}
            variant="outlined"
            disabled={paymentHistory.length === 0}
          >
            Export CSV
          </Button>
        </Box>
        
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Payment ID</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Type</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paymentHistory.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography color="text.secondary">
                      No payment history found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paymentHistory.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{formatDate(payment.date)}</TableCell>
                    <TableCell>
                      <Typography variant="body2" fontFamily="monospace">
                        {payment.payment_id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight="bold">
                        {payment.currency} {payment.amount.toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {getStatusChip(payment.status, payment.verified)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={payment.recurring ? 'Recurring' : 'One-time'}
                        variant="outlined"
                        size="small"
                        color={payment.recurring ? 'primary' : 'default'}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Payment Details">
                        <IconButton size="small">
                          <InfoOutlined />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        {/* Analytics Tab */}
        {subscriptionAnalytics?.has_subscription ? (
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    Subscription Overview
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Plan Type
                    </Typography>
                    <Typography variant="h6" color="primary">
                      {subscriptionAnalytics.subscription?.plan_type.toUpperCase()}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Monthly Amount
                    </Typography>
                    <Typography variant="h6">
                      {subscriptionAnalytics.subscription?.currency} {subscriptionAnalytics.subscription?.amount}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Next Billing Date
                    </Typography>
                    <Typography variant="body1">
                      {subscriptionAnalytics.subscription?.next_billing_date 
                        ? formatDate(subscriptionAnalytics.subscription.next_billing_date)
                        : 'N/A'
                      }
                    </Typography>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Status
                    </Typography>
                    <Chip
                      label={subscriptionAnalytics.subscription?.status.toUpperCase()}
                      color={subscriptionAnalytics.subscription?.status === 'active' ? 'success' : 'default'}
                      variant="filled"
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    Usage Statistics
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Total Payments Made
                    </Typography>
                    <Typography variant="h6" color="primary">
                      {subscriptionAnalytics.analytics?.total_payments || 0}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Total Amount Paid
                    </Typography>
                    <Typography variant="h6">
                      LKR {subscriptionAnalytics.analytics?.total_amount_paid?.toFixed(2) || '0.00'}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Subscription Age
                    </Typography>
                    <Typography variant="body1">
                      {subscriptionAnalytics.analytics?.subscription_age_days 
                        ? `${subscriptionAnalytics.analytics.subscription_age_days} days`
                        : 'N/A'
                      }
                    </Typography>
                  </Box>
                  
                  {subscriptionAnalytics.analytics?.days_since_last_payment !== null && subscriptionAnalytics.analytics?.days_since_last_payment !== undefined && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        Days Since Last Payment
                      </Typography>
                      <Typography variant="body1">
                        {subscriptionAnalytics.analytics.days_since_last_payment} days
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
            
            <Grid size={{ xs: 12 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    Recent Payments
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  {subscriptionAnalytics.recent_payments && subscriptionAnalytics.recent_payments.length > 0 ? (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Payment ID</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell>Amount</TableCell>
                            <TableCell>Status</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {subscriptionAnalytics.recent_payments.map((payment, index) => (
                            <TableRow key={index}>
                              <TableCell>
                                <Typography variant="body2" fontFamily="monospace">
                                  {payment.payment_id}
                                </Typography>
                              </TableCell>
                              <TableCell>{formatDate(payment.date)}</TableCell>
                              <TableCell>LKR {payment.amount}</TableCell>
                              <TableCell>{getStatusChip(payment.status)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography color="text.secondary">
                      No recent payments found
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        ) : (
          <Alert severity="info">
            <Typography variant="h6">No Active Subscription</Typography>
            <Typography>
              You don't have an active subscription. Upgrade to Pro to access premium features.
            </Typography>
            <Button
              variant="contained"
              color="primary"
              onClick={handleUpgradeClick}
              sx={{ mt: 2 }}
            >
              Upgrade to Pro
            </Button>
          </Alert>
        )}
      </TabPanel>

      {/* Upgrade Dialog */}
      <Dialog open={showUpgradeDialog} onClose={() => setShowUpgradeDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Upgrade to Pro Plan</DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            Upgrade to Pro plan for LKR 2,500 per month and get access to:
          </Typography>
          <Box component="ul" sx={{ mt: 2 }}>
            <Typography component="li">Advanced Analytics</Typography>
            <Typography component="li">Unlimited Searches</Typography>
            <Typography component="li">Priority Support</Typography>
            <Typography component="li">Export Reports</Typography>
          </Box>
          
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowUpgradeDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleUpgrade}
            variant="contained"
            disabled={isUpgrading}
          >
            {isUpgrading ? 'Processing...' : 'Upgrade Now'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MyPlan;