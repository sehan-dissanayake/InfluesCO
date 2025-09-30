import React from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
} from '@mui/material';
import {
  Cancel,
  Home,
  Refresh,
  ViewList,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const PaymentCancel: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="sm" sx={{ mt: 8, mb: 4 }}>
      <Paper 
        elevation={3} 
        sx={{ 
          p: 4, 
          textAlign: 'center',
          background: 'linear-gradient(135deg, #fff3e0 0%, #ffcc02 100%)',
          border: '2px solid #ff9800'
        }}
      >
        {/* Cancel Icon */}
        <Box sx={{ mb: 3 }}>
          <Cancel 
            sx={{ 
              fontSize: 80, 
              color: 'warning.main',
              filter: 'drop-shadow(0 4px 8px rgba(255, 152, 0, 0.3))'
            }} 
          />
        </Box>

        {/* Cancel Message */}
        <Typography variant="h4" gutterBottom fontWeight="bold" color="warning.main">
          Payment Cancelled
        </Typography>

        <Typography variant="h6" gutterBottom color="text.secondary">
          Your payment was cancelled
        </Typography>

        <Typography variant="body1" sx={{ mb: 4 }} color="text.secondary">
          No charges have been made to your account. You can try again anytime to upgrade to Pro.
        </Typography>

        {/* Information Box */}
        <Box sx={{ mb: 4, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
          <Typography variant="subtitle1" gutterBottom fontWeight="bold">
            What happens next?
          </Typography>
          <Typography variant="body2" textAlign="left">
            • Your account remains on the Standard plan<br />
            • No payment has been processed<br />
            • You can try upgrading again anytime<br />
            • All your data and settings are preserved
          </Typography>
        </Box>

        {/* Action Buttons */}
        <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
          <Button
            variant="contained"
            color="primary"
            startIcon={<Refresh />}
            onClick={() => navigate('/my-plan')}
            sx={{ minWidth: 160 }}
          >
            Try Again
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<ViewList />}
            onClick={() => navigate('/my-plan')}
            sx={{ minWidth: 160 }}
          >
            View Plans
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
          Having trouble with payment? Contact our support team at{' '}
          <a href="mailto:support@influesco.com" style={{ color: 'inherit' }}>
            support@influesco.com
          </a>
        </Typography>

        {/* Pro Features Reminder */}
        <Box sx={{ mt: 4, p: 2, bgcolor: 'rgba(255, 255, 255, 0.7)', borderRadius: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            ✨ Upgrade to Pro and get:
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Unlimited searches • Advanced analytics • AI matching • Priority support
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default PaymentCancel;