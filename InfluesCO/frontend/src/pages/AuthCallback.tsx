import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { PageLoader } from '@/components/ui/spinner';
import toast from 'react-hot-toast';

export default function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setAuthenticatedUser, user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(true);
  const [redirectPath, setRedirectPath] = useState<string | null>(null);
  const hasProcessed = useRef(false);

  useEffect(() => {
    // Prevent multiple executions (especially in React Strict Mode)
    if (hasProcessed.current) return;
    
    const handleCallback = async () => {
      hasProcessed.current = true;
      
      try {
        const token = searchParams.get('token');
        const userId = searchParams.get('user_id');
        const email = searchParams.get('email');
        const name = searchParams.get('name');
        const role = searchParams.get('role');

        if (!token || !userId || !email) {
          toast.error('Invalid authentication callback');
          navigate('/brand/login', { replace: true });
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

        // Show welcome message
        toast.success(`Welcome, ${name || email}!`);
        
        // Set redirect path based on role
        if (role === 'admin') {
          setRedirectPath('/admin/dashboard');
        } else {
          setRedirectPath('/brand/dashboard');
        }
        
      } catch (error) {
        console.error('Auth callback error:', error);
        toast.error('Authentication failed');
        navigate('/brand/login', { replace: true });
      } finally {
        setIsProcessing(false);
      }
    };

    handleCallback();
    // Only depend on searchParams to avoid re-running when other values change
  }, [searchParams, navigate, setAuthenticatedUser]);

  // Wait for user to be set in context before redirecting
  if (user && redirectPath) {
    return <Navigate to={redirectPath} replace />;
  }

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
