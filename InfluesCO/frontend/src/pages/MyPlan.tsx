import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  CreditCard,
  History,
  BarChart3,
  Download,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  XCircle,
  Crown,
  Sparkles,
  Users,
  Search,
  Shield,
  Star,
  Settings,
  Plus,
  Eye,
  CreditCard as CardIcon,
  Receipt,
  Lock,
  Unlock,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import PayHereService from '../services/payhere';
import { api } from '../services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LoadingOverlay, ButtonSpinner } from '@/components/ui/spinner';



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
        setError('');
        // Refresh data to show the new subscription
        await loadData();
        // Refresh again after a delay to ensure backend has fully processed
        setTimeout(async () => {
          await loadData();
        }, 3000);
      } else if (paymentResult.dismissed) {
        // User closed the payment popup - don't show this as an error
        console.log('Payment cancelled by user');
      } else {
        // Payment failed or verification failed - show error but keep dialog open
        const errorMsg = paymentResult.error || 'Payment verification failed. Please contact support if you were charged.';
        setError(errorMsg);
        // Don't close the dialog so user can try again
      }
      
    } catch (error: any) {
      console.error('Payment failed:', error);
      const errorMsg = error.message || 'Payment failed. Please try again.';
      setError(errorMsg);
      // Don't close the dialog so user can see the error and try again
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


  const planFeatures = {
    free: [
      { name: 'Basic Influencer Search', included: true },
      { name: 'Up to 5 searches/month', included: true },
      { name: 'Basic Analytics', included: true },
      { name: 'Community Support', included: true },
      { name: 'Advanced Analytics', included: false },
      { name: 'Unlimited Searches', included: false },
      { name: 'Priority Support', included: false },
      { name: 'Export Reports', included: false },
    ],
    pro: [
      { name: 'Basic Influencer Search', included: true },
      { name: 'Unlimited searches', included: true },
      { name: 'Advanced Analytics', included: true },
      { name: 'Priority Support', included: true },
      { name: 'Export Reports', included: true },
      { name: 'AI-Powered Insights', included: true },
      { name: 'Custom Dashboards', included: true },
      { name: 'API Access', included: true },
    ],
    enterprise: [
      { name: 'Everything in Pro', included: true },
      { name: 'White-label Solution', included: true },
      { name: 'Custom Integrations', included: true },
      { name: 'Dedicated Account Manager', included: true },
      { name: 'SLA Guarantee', included: true },
      { name: 'Advanced Security', included: true },
      { name: 'Custom Analytics', included: true },
      { name: 'Priority Feature Requests', included: true },
    ],
  };

  return (
    <LoadingOverlay isLoading={loading} text="Loading subscription data...">
      <div className="min-h-screen bg-background relative overflow-hidden">
        {/* Sophisticated Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background/98 to-background/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.03),transparent_50%)]" />
        
        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-r from-emerald-500/5 to-cyan-500/5 rounded-full blur-3xl" />

        <div className="container mx-auto px-6 py-6 max-w-7xl relative z-10">
          {/* Premium Hero Section */}
          <motion.div 
            className="mb-12 pt-2"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <motion.h1 
                  className="text-5xl md:text-6xl font-black mb-4 tracking-tight leading-tight"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  <span className="block text-foreground">Subscription</span>
                  <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600">
                    Management Hub
                  </span>
                </motion.h1>
                <motion.p 
                  className="text-xl text-muted-foreground max-w-2xl leading-relaxed"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                >
                  Manage your subscription, track usage, and optimize your InfluesCO experience.
                </motion.p>
              </div>
              
              {/* Header Actions */}
              <motion.div 
                className="flex items-center gap-3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
              >
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-2"
                >
                  <Settings className="w-4 h-4" />
                  Settings
                </Button>
              </motion.div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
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
              </motion.div>
            )}
          </motion.div>

          {/* Current Plan Status Card */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/5 via-transparent to-purple-500/5">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                      <Crown className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-foreground">Current Plan</h2>
                      <p className="text-muted-foreground">
                        {getCurrentPlan() === 'pro' 
                          ? 'You have full access to all InfluesCO features' 
                          : 'Limited access with basic features'
                        }
                      </p>
                    </div>
                  </div>
                  <Badge
                    className={`px-4 py-2 text-sm font-semibold ${
                      getCurrentPlan() === 'pro' 
                        ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' 
                        : 'bg-gray-500 text-white'
                    }`}
                  >
                    {getCurrentPlan() === 'pro' ? 'PRO' : 'STANDARD'}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-4xl font-black text-primary mb-2">
                      {getCurrentPlan() === 'pro' ? 'LKR 2,500' : 'Free'}
                    </p>
                    <p className="text-sm text-muted-foreground">Monthly</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-2xl font-bold text-foreground mb-2">
                      {subscriptionAnalytics?.subscription?.status === 'active' ? 'Active' : 'Active'}
                    </p>
                    <p className="text-sm text-muted-foreground">Status</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-2xl font-bold text-foreground mb-2">
                      {subscriptionAnalytics?.subscription?.next_billing_date 
                        ? formatDate(subscriptionAnalytics.subscription.next_billing_date)
                        : 'N/A'
                      }
                    </p>
                    <p className="text-sm text-muted-foreground">Next Billing</p>
                  </div>
                </div>

                {getCurrentPlan() === 'standard' && !subscriptionAnalytics?.has_subscription ? (
                  <div className="mt-6 text-center">
                    <Button
                      size="lg"
                      onClick={handleUpgradeClick}
                      disabled={isUpgrading}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold px-8 py-3 rounded-xl shadow-lg"
                    >
                      <Crown className="w-5 h-5 mr-2" />
                      Upgrade to Pro
                    </Button>
                  </div>
                ) : (
                  subscriptionAnalytics?.subscription && (
                    <div className="mt-6 flex items-center justify-center gap-4">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!subscriptionAnalytics.subscription.cancel_at_period_end}
                          onChange={(e) => handleSubscriptionToggle(!e.target.checked)}
                          disabled={loading}
                          className="w-5 h-5 rounded border-2 border-primary text-primary focus:ring-primary"
                        />
                        <span className="font-medium">
                          {subscriptionAnalytics.subscription.cancel_at_period_end
                            ? "Auto-renewal paused"
                            : "Auto-renewal active"
                          }
                        </span>
                      </label>
                    </div>
                  )
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Usage Overview Cards */}
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            {[
              {
                title: 'Searches Used',
                value: '72',
                limit: getCurrentPlan() === 'pro' ? '∞' : '5',
                percentage: getCurrentPlan() === 'pro' ? 100 : 85,
                icon: <Search className="w-5 h-5" />,
                color: 'from-blue-500 to-cyan-500',
                bgColor: 'from-blue-500/10 to-cyan-500/10',
                borderColor: 'border-blue-500/20',
              },
              {
                title: 'Influencers Saved',
                value: '42',
                limit: getCurrentPlan() === 'pro' ? '∞' : '10',
                percentage: getCurrentPlan() === 'pro' ? 100 : 90,
                icon: <Users className="w-5 h-5" />,
                color: 'from-purple-500 to-pink-500',
                bgColor: 'from-purple-500/10 to-pink-500/10',
                borderColor: 'border-purple-500/20',
              },
              {
                title: 'API Calls Made',
                value: '1,247',
                limit: getCurrentPlan() === 'pro' ? '∞' : '100',
                percentage: getCurrentPlan() === 'pro' ? 100 : 75,
                icon: <BarChart3 className="w-5 h-5" />,
                color: 'from-emerald-500 to-teal-500',
                bgColor: 'from-emerald-500/10 to-teal-500/10',
                borderColor: 'border-emerald-500/20',
              },
              {
                title: 'Storage Used',
                value: '2.4 GB',
                limit: getCurrentPlan() === 'pro' ? '∞' : '5 GB',
                percentage: getCurrentPlan() === 'pro' ? 100 : 48,
                icon: <Shield className="w-5 h-5" />,
                color: 'from-orange-500 to-red-500',
                bgColor: 'from-orange-500/10 to-red-500/10',
                borderColor: 'border-orange-500/20',
              },
            ].map((metric, index) => (
              <motion.div
                key={metric.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.7 + index * 0.1 }}
                whileHover={{ y: -4, scale: 1.02 }}
                className={`p-6 rounded-2xl border ${metric.borderColor} bg-gradient-to-br ${metric.bgColor} backdrop-blur-xl hover:shadow-lg transition-all duration-300`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${metric.color} flex items-center justify-center text-white`}>
                    {metric.icon}
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {metric.value} / {metric.limit}
                  </Badge>
                </div>
                
                <h3 className="text-lg font-bold text-foreground mb-2">{metric.title}</h3>
                
                <div className="space-y-2">
                  <Progress value={metric.percentage} className="h-2" />
                  <p className="text-sm text-muted-foreground">
                    {metric.percentage}% of monthly limit
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Plan Comparison Section */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            <div className="text-center mb-8">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.9 }}
              >
                <Badge 
                  variant="outline" 
                  className="px-6 py-2 text-sm font-medium border-primary/20 bg-primary/5 mb-6"
                >
                  <Sparkles className="w-4 h-4 mr-2 text-primary" />
                  Choose Your Plan
                </Badge>
              </motion.div>
              
              <motion.h2 
                className="text-4xl md:text-5xl font-black mb-4 tracking-tight"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1.0 }}
              >
                <span className="block text-foreground">Flexible</span>
                <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600">
                  Pricing Plans
                </span>
              </motion.h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  name: 'Free',
                  price: 'Free',
                  period: 'Forever',
                  description: 'Perfect for getting started',
                  features: planFeatures.free,
                  color: 'from-gray-500 to-gray-600',
                  bgColor: 'from-gray-500/10 to-gray-600/10',
                  borderColor: 'border-gray-500/20',
                  popular: false,
                },
                {
                  name: 'Pro',
                  price: 'LKR 2,500',
                  period: 'per month',
                  description: 'Most popular for growing brands',
                  features: planFeatures.pro,
                  color: 'from-blue-500 to-purple-500',
                  bgColor: 'from-blue-500/10 to-purple-500/10',
                  borderColor: 'border-blue-500/20',
                  popular: true,
                },
                {
                  name: 'Enterprise',
                  price: 'Custom',
                  period: 'contact us',
                  description: 'For large organizations',
                  features: planFeatures.enterprise,
                  color: 'from-emerald-500 to-teal-500',
                  bgColor: 'from-emerald-500/10 to-teal-500/10',
                  borderColor: 'border-emerald-500/20',
                  popular: false,
                },
              ].map((plan, index) => (
                <motion.div
                  key={plan.name}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1.1 + index * 0.1 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className={`relative p-8 rounded-3xl border ${plan.borderColor} bg-gradient-to-br ${plan.bgColor} backdrop-blur-xl hover:shadow-2xl transition-all duration-500 ${
                    plan.popular ? 'ring-2 ring-primary/50 scale-105' : ''
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <Badge className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-1">
                        <Star className="w-3 h-3 mr-1" />
                        Most Popular
                      </Badge>
                    </div>
                  )}
                  
                  <div className="text-center mb-6">
                    <div className={`w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br ${plan.color} flex items-center justify-center mb-4`}>
                      <Crown className="w-8 h-8 text-white" />
                    </div>
                    
                    <h3 className="text-2xl font-bold text-foreground mb-2">{plan.name}</h3>
                    <p className="text-muted-foreground mb-4">{plan.description}</p>
                    
                    <div className="mb-6">
                      <span className="text-4xl font-black text-primary">{plan.price}</span>
                      <span className="text-muted-foreground ml-2">{plan.period}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-3 mb-8">
                    {plan.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          feature.included ? 'bg-green-500' : 'bg-gray-300'
                        }`}>
                          {feature.included ? (
                            <CheckCircle className="w-3 h-3 text-white" />
                          ) : (
                            <XCircle className="w-3 h-3 text-white" />
                          )}
                        </div>
                        <span className={`text-sm ${
                          feature.included ? 'text-foreground' : 'text-muted-foreground'
                        }`}>
                          {feature.name}
                        </span>
                      </div>
                    ))}
                  </div>
                  
                  <Button
                    className={`w-full h-12 text-base font-semibold rounded-xl ${
                      plan.popular 
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white'
                        : 'bg-muted hover:bg-muted/80 text-foreground'
                    }`}
                    onClick={() => {
                      if (plan.name === 'Pro') {
                        handleUpgradeClick();
                      }
                    }}
                  >
                    {plan.name === 'Free' ? 'Current Plan' : 
                     plan.name === 'Pro' ? 'Upgrade to Pro' : 
                     'Contact Sales'}
                  </Button>
                </motion.div>
              ))}
            </div>
          </motion.div>


          {/* Billing History Timeline */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
          >
            <Card className="overflow-hidden">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl font-bold flex items-center gap-2">
                      <History className="w-6 h-6" />
                      Billing History
                    </CardTitle>
                    <CardDescription>
                      Your complete payment history and invoices.
                    </CardDescription>
                  </div>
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
              </CardHeader>
              <CardContent>
                {paymentHistory.length === 0 ? (
                  <div className="text-center py-12">
                    <Receipt className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">No Payment History</h3>
                    <p className="text-muted-foreground">Your payment history will appear here once you make your first payment.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {paymentHistory.map((payment, index) => (
                      <motion.div
                        key={payment.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 rounded-lg border hover:shadow-md transition-all duration-200"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                            payment.status === '2' ? 'bg-green-500' :
                            payment.status === '0' ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}>
                            <CreditCard className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground">
                              {payment.currency} {payment.amount.toFixed(2)}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {formatDate(payment.date)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          {getStatusChip(payment.status, payment.verified)}
                          <Badge
                            variant={payment.recurring ? 'default' : 'outline'}
                            className={payment.recurring ? 'bg-blue-500' : ''}
                          >
                            {payment.recurring ? 'Recurring' : 'One-time'}
                          </Badge>
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Payment Methods & Settings */}
          <motion.div
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.3 }}
          >
            {/* Payment Methods */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <CardIcon className="w-5 h-5" />
                  Payment Methods
                </CardTitle>
                <CardDescription>
                  Manage your payment methods and billing information.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg border bg-gradient-to-r from-blue-500/5 to-purple-500/5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                          <CreditCard className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold">**** **** **** 4242</p>
                          <p className="text-sm text-muted-foreground">Expires 12/25</p>
                        </div>
                      </div>
                      <Badge className="bg-green-500">Default</Badge>
                    </div>
                  </div>
                  
                  <Button variant="outline" className="w-full gap-2">
                    <Plus className="w-4 h-4" />
                    Add Payment Method
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Billing Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Billing Settings
                </CardTitle>
                <CardDescription>
                  Configure your billing preferences and notifications.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">Email Invoices</p>
                      <p className="text-sm text-muted-foreground">Receive invoices via email</p>
                    </div>
                    <Button variant="outline" size="sm">
                      <Unlock className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">Auto-renewal</p>
                      <p className="text-sm text-muted-foreground">Automatically renew subscription</p>
                    </div>
                    <Button variant="outline" size="sm">
                      <Lock className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">Usage Alerts</p>
                      <p className="text-sm text-muted-foreground">Get notified when approaching limits</p>
                    </div>
                    <Button variant="outline" size="sm">
                      <Unlock className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Upgrade Dialog */}
        {showUpgradeDialog && (
          <motion.div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowUpgradeDialog(false)}
          >
            <motion.div 
              className="relative w-full max-w-md mx-4 p-8 rounded-xl shadow-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6">
                <h2 className="text-3xl font-bold mb-3 text-gray-900 dark:text-white">Upgrade to Pro Plan</h2>
                <p className="text-gray-600 dark:text-gray-300 text-base">
                  Upgrade to Pro plan for LKR 2,500 per month and get access to:
                </p>
              </div>
              
              <ul className="space-y-4 mb-8">
                {[
                  'Advanced Analytics',
                  'Unlimited Searches',
                  'Priority Support',
                  'Export Reports',
                  'AI-Powered Insights',
                  'Custom Dashboards',
                  'API Access'
                ].map((feature, index) => (
                  <motion.li 
                    key={feature}
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                    <span className="text-gray-800 dark:text-gray-200 font-medium">{feature}</span>
                  </motion.li>
                ))}
              </ul>
              
              {error && (
                <Alert variant="destructive" className="mb-6">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              
              <div className="flex gap-4">
                <Button
                  variant="secondary"
                  onClick={() => setShowUpgradeDialog(false)}
                  className="flex-1 h-12 text-base font-semibold bg-white text-gray-900 hover:bg-gray-100"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpgrade}
                  disabled={isUpgrading}
                  className="flex-1 h-12 text-base font-semibold gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
                >
                  {isUpgrading ? (
                    <ButtonSpinner isLoading={true} loadingText="Processing..." />
                  ) : (
                    'Upgrade Now'
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </LoadingOverlay>
  );
};

export default MyPlan;