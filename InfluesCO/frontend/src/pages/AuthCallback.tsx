import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { PageLoader } from '@/components/ui/spinner';
import toast from 'react-hot-toast';

export default function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setAuthenticatedUser } = useAuth();
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const token = searchParams.get('token');
        const userId = searchParams.get('user_id');
        const email = searchParams.get('email');
        const name = searchParams.get('name');
        const role = searchParams.get('role');

        if (!token || !userId || !email) {
          toast.error('Invalid authentication callback');
          navigate('/login/brand');
          return;
        }
        
        const userData = {
          id: userId,
          email: email,
          full_name: name || '',
          role: (role as 'brand' | 'admin') || 'brand',
          is_active: true,
          is_verified: true,
          created_at: new Date().toISOString()
        };

        // Update auth context
        setAuthenticatedUser(userData, token);

        toast.success(`Welcome, ${name || email}!`);
        
        // Redirect based on role
        if (role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/brand/dashboard');
        }
        
      } catch (error) {
        console.error('Auth callback error:', error);
        toast.error('Authentication failed');
        navigate('/login/brand');
      } finally {
        setIsProcessing(false);
      }
    };

    handleCallback();
  }, [searchParams, navigate, setAuthenticatedUser]);

  if (isProcessing) {
    return <PageLoader text="Completing authentication..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900">Redirecting...</h2>
      </div>
    </div>
  );
}
