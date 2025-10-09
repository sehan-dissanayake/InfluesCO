import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  History,
  BarChart3,
  Download,
  RefreshCw,
  Info,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  XCircle,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import PayHereService from '../services/payhere';
import { api } from '../services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Spinner, LoadingOverlay, ButtonSpinner, ListSkeleton } from '@/components/ui/spinner';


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
      {value === index && <div className="p-6">{children}</div>}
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
    let color = 'default';
    let icon: React.ReactElement | undefined = undefined;
    
    if (status === '2' || status === 'completed') {
      color = 'success';
      icon = <CheckCircle className="w-3 h-3" />;
    } else if (status === '0' || status === 'pending') {
      color = 'warning';
      icon = <AlertTriangle className="w-3 h-3" />;
    } else if (status === '-1' || status === 'failed') {
      color = 'error';
      icon = <XCircle className="w-3 h-3" />;
    }
    
    return (
      <Badge
        variant={verified ? 'default' : 'outline'}
        className={`${
          color === 'success' ? 'bg-green-500 text-white' :
          color === 'warning' ? 'bg-yellow-500 text-white' :
          color === 'error' ? 'bg-red-500 text-white' :
          ''
        }`}
      >
        {icon}
        <span className="ml-1">
          {status === '2' ? 'Success' : status === '0' ? 'Pending' : status === '-1' ? 'Failed' : status}
        </span>
      </Badge>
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
    <LoadingOverlay isLoading={loading} text="Loading subscription data...">
      <div className="max-w-7xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl md:text-4xl font-bold">
          Subscription Management
        </h1>
        <Button
          onClick={handleRefresh}
          disabled={refreshing}
          variant="outline"
          className="gap-2"
        >
          {refreshing ? (
            <ButtonSpinner isLoading={true} loadingText="Refreshing..." />
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              Refresh
            </>
          )}
        </Button>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setError('')}
            className="ml-auto"
          >
            ×
          </Button>
        </Alert>
      )}

      <div className="border-b border-border mb-6">
        <div className="flex gap-1">
          <button
            className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors ${
              tabValue === 0
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setTabValue(0)}
          >
            <CreditCard className="w-4 h-4" />
            Current Plan
          </button>
          <button
            className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors ${
              tabValue === 1
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setTabValue(1)}
          >
            <History className="w-4 h-4" />
            Payment History
          </button>
          <button
            className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors ${
              tabValue === 2
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setTabValue(2)}
          >
            <BarChart3 className="w-4 h-4" />
            Analytics
          </button>
        </div>
      </div>

      <TabPanel value={tabValue} index={0}>
        {/* Current Plan Tab */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="h-full">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Current Plan</h2>
                <Badge
                  className={getCurrentPlan() === 'pro' ? 'bg-blue-500' : 'bg-gray-500'}
                >
                  {getCurrentPlan() === 'pro' ? 'PRO' : 'STANDARD'}
                </Badge>
              </div>
              
              <p className="text-muted-foreground mb-4">
                {getCurrentPlan() === 'pro' 
                  ? 'You have full access to all InfluesCO features' 
                  : 'Limited access with basic features'
                }
              </p>
              
              <p className="text-4xl font-bold text-primary mb-4">
                {getCurrentPlan() === 'pro' ? 'LKR 2,500/month' : 'Free'}
              </p>
              
              {getCurrentPlan() === 'standard' && !subscriptionAnalytics?.has_subscription ? (
                <Button
                  className="w-full mt-4"
                  onClick={handleUpgradeClick}
                  disabled={isUpgrading}
                >
                  Upgrade to Pro
                </Button>
              ) : (
                subscriptionAnalytics?.subscription && (
                  <div className="mt-4">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!subscriptionAnalytics.subscription.cancel_at_period_end}
                        onChange={(e) => handleSubscriptionToggle(!e.target.checked)}
                        disabled={loading}
                        className="w-4 h-4"
                      />
                      <span>
                        {subscriptionAnalytics.subscription.cancel_at_period_end
                          ? "Auto-renewal paused"
                          : "Auto-renewal active"
                        }
                      </span>
                    </label>
                    {subscriptionAnalytics.subscription.cancel_at_period_end && (
                      <Alert variant="destructive" className="mt-2">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          Your subscription will not renew after the current billing period ends.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                )
              )}
            </CardContent>
          </Card>
          
          <Card className="h-full">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold mb-4">Plan Features</h2>
              <ul className="space-y-2 pl-2">
                <li className="text-sm">
                  {getCurrentPlan() === 'pro' ? '✅' : '❌'} Advanced Analytics
                </li>
                <li className="text-sm">
                  {getCurrentPlan() === 'pro' ? '✅' : '❌'} Unlimited Searches
                </li>
                <li className="text-sm">
                  {getCurrentPlan() === 'pro' ? '✅' : '❌'} Priority Support
                </li>
                <li className="text-sm">
                  {getCurrentPlan() === 'pro' ? '✅' : '❌'} Export Reports
                </li>
                <li className="text-sm">
                  ✅ Basic Influencer Search
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        {/* Payment History Tab */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Payment History</h2>
          <Button
            onClick={exportPaymentHistory}
            disabled={paymentHistory.length === 0}
            variant="outline"
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
        
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-4 font-semibold">Date</th>
                <th className="text-left p-4 font-semibold">Payment ID</th>
                <th className="text-left p-4 font-semibold">Amount</th>
                <th className="text-left p-4 font-semibold">Status</th>
                <th className="text-left p-4 font-semibold">Type</th>
                <th className="text-center p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paymentHistory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center p-8 text-muted-foreground">
                    No payment history found
                  </td>
                </tr>
              ) : (
                paymentHistory.map((payment) => (
                  <tr key={payment.id} className="border-t hover:bg-muted/50">
                    <td className="p-4">{formatDate(payment.date)}</td>
                    <td className="p-4">
                      <code className="text-xs bg-muted px-2 py-1 rounded">
                        {payment.payment_id}
                      </code>
                    </td>
                    <td className="p-4 font-bold">
                      {payment.currency} {payment.amount.toFixed(2)}
                    </td>
                    <td className="p-4">
                      {getStatusChip(payment.status, payment.verified)}
                    </td>
                    <td className="p-4">
                      <Badge
                        variant={payment.recurring ? 'default' : 'outline'}
                        className={payment.recurring ? 'bg-blue-500' : ''}
                      >
                        {payment.recurring ? 'Recurring' : 'One-time'}
                      </Badge>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        className="p-2 hover:bg-muted rounded"
                        title="Payment Details"
                      >
                        <Info className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        {/* Analytics Tab */}
        {subscriptionAnalytics?.has_subscription ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">Subscription Overview</h2>
                <div className="border-t pt-4 space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Plan Type</p>
                    <p className="text-xl font-semibold text-primary">
                      {subscriptionAnalytics.subscription?.plan_type.toUpperCase()}
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Amount</p>
                    <p className="text-xl font-semibold">
                      {subscriptionAnalytics.subscription?.currency} {subscriptionAnalytics.subscription?.amount}
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground">Next Billing Date</p>
                    <p className="text-base">
                      {subscriptionAnalytics.subscription?.next_billing_date 
                        ? formatDate(subscriptionAnalytics.subscription.next_billing_date)
                        : 'N/A'
                      }
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Status</p>
                    <Badge
                      className={
                        subscriptionAnalytics.subscription?.status === 'active'
                          ? 'bg-green-500'
                          : 'bg-gray-500'
                      }
                    >
                      {subscriptionAnalytics.subscription?.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">Usage Statistics</h2>
                <div className="border-t pt-4 space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Payments Made</p>
                    <p className="text-xl font-semibold text-primary">
                      {subscriptionAnalytics.analytics?.total_payments || 0}
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground">Total Amount Paid</p>
                    <p className="text-xl font-semibold">
                      LKR {subscriptionAnalytics.analytics?.total_amount_paid?.toFixed(2) || '0.00'}
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground">Subscription Age</p>
                    <p className="text-base">
                      {subscriptionAnalytics.analytics?.subscription_age_days 
                        ? `${subscriptionAnalytics.analytics.subscription_age_days} days`
                        : 'N/A'
                      }
                    </p>
                  </div>
                  
                  {subscriptionAnalytics.analytics?.days_since_last_payment !== null && subscriptionAnalytics.analytics?.days_since_last_payment !== undefined && (
                    <div>
                      <p className="text-sm text-muted-foreground">Days Since Last Payment</p>
                      <p className="text-base">
                        {subscriptionAnalytics.analytics.days_since_last_payment} days
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            
            <Card className="md:col-span-2">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">Recent Payments</h2>
                <div className="border-t pt-4">
                  {subscriptionAnalytics.recent_payments && subscriptionAnalytics.recent_payments.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-muted">
                          <tr>
                            <th className="text-left p-3 font-semibold">Payment ID</th>
                            <th className="text-left p-3 font-semibold">Date</th>
                            <th className="text-left p-3 font-semibold">Amount</th>
                            <th className="text-left p-3 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {subscriptionAnalytics.recent_payments.map((payment, index) => (
                            <tr key={index} className="border-t">
                              <td className="p-3">
                                <code className="text-xs bg-muted px-2 py-1 rounded">
                                  {payment.payment_id}
                                </code>
                              </td>
                              <td className="p-3">{formatDate(payment.date)}</td>
                              <td className="p-3">LKR {payment.amount}</td>
                              <td className="p-3">{getStatusChip(payment.status)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No recent payments found</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Alert className="p-6">
            <Info className="h-5 w-5" />
            <div>
              <h3 className="text-lg font-semibold mb-2">No Active Subscription</h3>
              <p className="text-muted-foreground mb-4">
                You don't have an active subscription. Upgrade to Pro to access premium features.
              </p>
              <Button onClick={handleUpgradeClick}>
                Upgrade to Pro
              </Button>
            </div>
          </Alert>
        )}
      </TabPanel>

      {/* Upgrade Dialog */}
      {showUpgradeDialog && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setShowUpgradeDialog(false)}
        >
          <div 
            className="relative w-full max-w-md mx-4 p-8 rounded-xl shadow-2xl"
            style={{
              backgroundColor: 'white',
              border: '1px solid rgba(0, 0, 0, 0.1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6">
              <h2 className="text-3xl font-bold mb-3 text-gray-900">Upgrade to Pro Plan</h2>
              <p className="text-gray-600 text-base">
                Upgrade to Pro plan for LKR 2,500 per month and get access to:
              </p>
            </div>
            
            <ul className="space-y-4 mb-8">
              <li className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                <span className="text-gray-900 font-medium">Advanced Analytics</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                <span className="text-gray-900 font-medium">Unlimited Searches</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                <span className="text-gray-900 font-medium">Priority Support</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                <span className="text-gray-900 font-medium">Export Reports</span>
              </li>
            </ul>
            
            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => setShowUpgradeDialog(false)}
                className="flex-1 h-12 text-base font-semibold"
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpgrade}
                disabled={isUpgrading}
                className="flex-1 h-12 text-base font-semibold gap-2"
                style={{
                  background: 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                }}
              >
                {isUpgrading ? (
                  <ButtonSpinner isLoading={true} loadingText="Processing..." />
                ) : (
                  'Upgrade Now'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
      </div>
    </LoadingOverlay>
  );
};

export default MyPlan;