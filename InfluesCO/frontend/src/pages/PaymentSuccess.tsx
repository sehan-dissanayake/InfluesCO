import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  CheckCircle,
  Home,
  ViewList,
} from '@mui/icons-material';
import { useNavigate, useSearchParams } from 'react-router-dom';

const PaymentSuccess: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  // Get order ID from URL parameters
  const orderId = searchParams.get('order_id');
  const paymentId = searchParams.get('payment_id');

  useEffect(() => {
    // Verify payment status and update subscription
    const verifyPayment = async () => {
      if (!orderId) {
        setError('No order ID found');
        setLoading(false);
        return;
      }

      try {
        // Optional: Call backend to verify payment status
        const response = await fetch(`/api/payments/verify/${orderId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });

        if (response.ok) {
          // Payment verified successfully
          console.log('Payment verified successfully');
        } else {
          console.warn('Payment verification failed, but user reached success page');
        }
      } catch (error) {
        console.error('Error verifying payment:', error);
        // Don't show error to user as they reached the success page
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [orderId]);

  if (loading) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8, mb: 4 }}>
        <Box display="flex" flexDirection="column" alignItems="center" gap={3}>
          <CircularProgress size={60} />
          <Typography variant="h6">Verifying your payment...</Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 8, mb: 4 }}>
      <Paper 
        elevation={3} 
        sx={{ 
          p: 4, 
          textAlign: 'center',
          background: 'linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%)',
          border: '2px solid #4caf50'
        }}
      >
        {/* Success Icon */}
        <Box sx={{ mb: 3 }}>
          <CheckCircle 
            sx={{ 
              fontSize: 80, 
              color: 'success.main',
              filter: 'drop-shadow(0 4px 8px rgba(76, 175, 80, 0.3))'
            }} 
          />
        </Box>

        {/* Success Message */}
        <Typography variant="h4" gutterBottom fontWeight="bold" color="success.main">
          Payment Successful! 🎉
        </Typography>

        <Typography variant="h6" gutterBottom color="text.secondary">
          Welcome to InfluesCO Pro!
        </Typography>

        <Typography variant="body1" sx={{ mb: 3 }} color="text.secondary">
          Your subscription has been activated and you now have access to all Pro features.
        </Typography>

        {/* Payment Details */}
        {orderId && (
          <Alert severity="info" sx={{ mb: 3, textAlign: 'left' }}>
            <Typography variant="body2">
              <strong>Order ID:</strong> {orderId}
            </Typography>
            {paymentId && (
              <Typography variant="body2">
                <strong>Payment ID:</strong> {paymentId}
              </Typography>
            )}
          </Alert>
        )}

        {/* Pro Features Reminder */}
        <Box sx={{ mb: 4, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
          <Typography variant="subtitle1" gutterBottom fontWeight="bold">
            You now have access to:
          </Typography>
          <Typography variant="body2" component="div" textAlign="left">
            ✓ Unlimited influencer searches<br />
            ✓ Advanced analytics and insights<br />
            ✓ AI-powered matching algorithm<br />
            ✓ Campaign performance tracking<br />
            ✓ Export reports (PDF/CSV)<br />
            ✓ Priority support
          </Typography>
        </Box>

        {/* Action Buttons */}
        <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
          <Button
            variant="contained"
            color="primary"
            startIcon={<ViewList />}
            onClick={() => navigate('/my-plan')}
            sx={{ minWidth: 160 }}
          >
            View My Plan
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<Home />}
            onClick={() => navigate('/')}
            sx={{ minWidth: 160 }}
          >
            Go to Dashboard
          </Button>
        </Box>

        {/* Support Information */}
        <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
          Need help? Contact our support team at{' '}
          <a href="mailto:support@influesco.com" style={{ color: 'inherit' }}>
            support@influesco.com
          </a>
        </Typography>

        {error && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>
    </Container>
  );
};

export default PaymentSuccess;