import React from 'react';
import {
  XCircle,
  Home,
  RefreshCw,
  CreditCard,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const PaymentCancel: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="container max-w-2xl mx-auto px-4 mt-16 mb-8">
      <Card 
        className="text-center shadow-xl"
        style={{
          background: 'linear-gradient(135deg, #fff3e0 0%, #ffcc02 100%)',
          border: '2px solid #ff9800'
        }}
      >
        <CardContent className="p-8">
          {/* Cancel Icon */}
          <div className="mb-6">
            <XCircle 
              className="w-20 h-20 mx-auto text-orange-600"
              style={{
                filter: 'drop-shadow(0 4px 8px rgba(255, 152, 0, 0.3))'
              }}
            />
          </div>

          {/* Cancel Message */}
          <h1 className="text-4xl font-bold text-orange-600 mb-3">
            Payment Cancelled
          </h1>

          <h2 className="text-2xl text-gray-700 mb-3">
            Your payment was cancelled
          </h2>

          <p className="text-base text-gray-600 mb-8">
            No charges have been made to your account. You can try again anytime to upgrade to Pro.
          </p>

          {/* Information Box */}
          <div className="mb-8 p-4 bg-white rounded-lg shadow-sm">
            <h3 className="text-lg font-bold mb-3">
              What happens next?
            </h3>
            <div className="text-left text-sm space-y-1 text-gray-700">
              <p>• Your account remains on the Standard plan</p>
              <p>• No payment has been processed</p>
              <p>• You can try upgrading again anytime</p>
              <p>• All your data and settings are preserved</p>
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
              <RefreshCw className="w-4 h-4" />
              Try Again
            </Button>
            
            <Button
              variant="outline"
              onClick={() => navigate('/my-plan')}
              className="min-w-[160px] gap-2"
            >
              <CreditCard className="w-4 h-4" />
              View Plans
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
          <p className="text-sm text-gray-600 mb-8">
            Having trouble with payment? Contact our support team at{' '}
            <a href="mailto:support@influesco.com" className="text-blue-600 hover:underline">
              support@influesco.com
            </a>
          </p>

          {/* Pro Features Reminder */}
          <div className="p-4 bg-white/70 rounded-lg shadow-sm">
            <h4 className="text-base font-semibold mb-2">
              ✨ Upgrade to Pro and get:
            </h4>
            <p className="text-sm text-gray-600">
              Unlimited searches • Advanced analytics • AI matching • Priority support
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentCancel;