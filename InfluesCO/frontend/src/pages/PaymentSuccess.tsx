import React, { useEffect, useState } from 'react';
import {
  CheckCircle,
  Home,
  List,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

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
      <div className="container max-w-2xl mx-auto px-4 mt-16 mb-8">
        <div className="flex flex-col items-center gap-6">
          <Loader2 className="w-16 h-16 animate-spin text-primary" />
          <h2 className="text-2xl font-semibold">Verifying your payment...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-2xl mx-auto px-4 mt-16 mb-8">
      <Card 
        className="text-center shadow-xl"
        style={{
          background: 'linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%)',
          border: '2px solid #4caf50'
        }}
      >
        <CardContent className="p-8">
          {/* Success Icon */}
          <div className="mb-6">
            <CheckCircle 
              className="w-20 h-20 mx-auto text-green-600"
              style={{
                filter: 'drop-shadow(0 4px 8px rgba(76, 175, 80, 0.3))'
              }}
            />
          </div>

          {/* Success Message */}
          <h1 className="text-4xl font-bold text-green-600 mb-3">
            Payment Successful! 🎉
          </h1>

          <h2 className="text-2xl text-gray-700 mb-3">
            Welcome to InfluesCO Pro!
          </h2>

          <p className="text-base text-gray-600 mb-6">
            Your subscription has been activated and you now have access to all Pro features.
          </p>

          {/* Payment Details */}
          {orderId && (
            <Alert className="mb-6 text-left bg-blue-50 border-blue-200">
              <AlertCircle className="h-4 w-4 text-blue-600" />
              <AlertDescription>
                <p className="text-sm">
                  <strong>Order ID:</strong> {orderId}
                </p>
                {paymentId && (
                  <p className="text-sm">
                    <strong>Payment ID:</strong> {paymentId}
                  </p>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* Pro Features Reminder */}
          <div className="mb-8 p-4 bg-white rounded-lg shadow-sm">
            <h3 className="text-lg font-bold mb-3">
              You now have access to:
            </h3>
            <div className="text-left text-sm space-y-1 text-gray-700">
              <p>✓ Unlimited influencer searches</p>
              <p>✓ Advanced analytics and insights</p>
              <p>✓ AI-powered matching algorithm</p>
              <p>✓ Campaign performance tracking</p>
              <p>✓ Export reports (PDF/CSV)</p>
              <p>✓ Priority support</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center flex-wrap mb-6">
            <Button
              onClick={() => navigate('/my-plan')}
              className="min-w-[160px] gap-2"
              style={{
                background: 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
              }}
            >
              <List className="w-4 h-4" />
              View My Plan
            </Button>
            
            <Button
              variant="outline"
              onClick={() => navigate('/')}
              className="min-w-[160px] gap-2"
            >
              <Home className="w-4 h-4" />
              Go to Dashboard
            </Button>
          </div>

          {/* Support Information */}
          <p className="text-sm text-gray-600">
            Need help? Contact our support team at{' '}
            <a href="mailto:support@influesco.com" className="text-blue-600 hover:underline">
              support@influesco.com
            </a>
          </p>

          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccess;