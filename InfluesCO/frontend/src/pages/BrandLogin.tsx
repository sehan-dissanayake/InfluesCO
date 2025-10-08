import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';

export const BrandLogin: React.FC = () => {
  const { user, login, googleLogin } = useAuth();
  const { theme: themeMode } = useThemeContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to="/brand/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await login(email, password, 'brand');
    } catch (error: any) {
      setError(error.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await googleLogin();
    } catch (error: any) {
      setError(error.message || 'Google login failed. Please try again.');
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div
      className="min-h-[85vh] flex items-center justify-center py-12 relative overflow-hidden"
    >
      {/* Background decorative gradients */}
      <div
        className="absolute top-[10%] right-[5%] w-[40%] h-[60%] pointer-events-none z-0"
        style={{
          background: themeMode === 'dark'
            ? 'radial-gradient(circle, rgba(91, 141, 239, 0.08) 0%, rgba(91, 141, 239, 0) 70%)'
            : 'radial-gradient(circle, rgba(0, 98, 255, 0.04) 0%, rgba(0, 98, 255, 0) 70%)',
        }}
      />
      <div
        className="absolute bottom-[10%] left-[5%] w-[30%] h-[40%] pointer-events-none z-0"
        style={{
          background: themeMode === 'dark'
            ? 'radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, rgba(99, 102, 241, 0) 70%)'
            : 'radial-gradient(circle, rgba(99, 102, 241, 0.04) 0%, rgba(99, 102, 241, 0) 70%)',
        }}
      />

      <div className="container max-w-md mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-10 animate-fadeIn">
          <h1
            className="text-4xl md:text-5xl font-bold mb-4"
            style={{
              color: themeMode === 'dark' ? '#FFFFFF' : '#15173F',
            }}
          >
            Brand Login
          </h1>
          <p
            className="text-lg max-w-md mx-auto leading-relaxed"
            style={{
              color: themeMode === 'dark' ? '#9CA3AF' : '#6B7280',
            }}
          >
            Sign in to your{' '}
            <span
              className="font-bold"
              style={{
                color: themeMode === 'dark' ? '#8BB5FF' : '#0062FF',
              }}
            >
              InfluesCO
            </span>{' '}
            brand account
          </p>
        </div>

        {/* Login Card */}
        <div
          className="p-8 md:p-10 rounded-3xl relative overflow-hidden animate-scaleIn"
          style={{
            background: themeMode === 'dark'
              ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
            border: '1px solid',
            borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
            boxShadow: themeMode === 'dark'
              ? '0 20px 40px rgba(0, 0, 0, 0.2)'
              : '0 20px 40px rgba(0, 98, 255, 0.1)',
          }}
        >
          {/* Shimmer effect */}
          <div
            className="absolute top-0 left-0 right-0 h-full pointer-events-none animate-shimmer"
            style={{
              background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0) 100%)',
              transform: 'translateX(-100%)',
            }}
          />

          {error && (
            <Alert
              variant="destructive"
              className="mb-6 rounded-2xl animate-fadeIn"
              style={{
                boxShadow: themeMode === 'dark'
                  ? '0 4px 12px rgba(255, 59, 59, 0.2)'
                  : '0 4px 12px rgba(255, 59, 59, 0.1)',
              }}
            >
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              {/* Email Input */}
              <div className="mb-6 transition-transform duration-200 focus-within:-translate-y-0.5">
                <label
                  htmlFor="email"
                  className="block text-sm font-medium mb-2"
                  style={{
                    color: themeMode === 'dark' ? '#D1D5DB' : '#374151',
                  }}
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5"
                    style={{
                      color: themeMode === 'dark' ? '#8BB5FF' : '#0062FF',
                    }}
                  />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-11 py-6 rounded-2xl text-base transition-all duration-300 focus:-translate-y-0.5"
                    style={{
                      borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.3)' : 'rgba(0, 98, 255, 0.2)',
                      background: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#FFFFFF',
                      color: themeMode === 'dark' ? '#FFFFFF' : '#15173F',
                    }}
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="mb-3 transition-transform duration-200 focus-within:-translate-y-0.5">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium mb-2"
                  style={{
                    color: themeMode === 'dark' ? '#D1D5DB' : '#374151',
                  }}
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5"
                    style={{
                      color: themeMode === 'dark' ? '#8BB5FF' : '#0062FF',
                    }}
                  />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-11 pr-11 py-6 rounded-2xl text-base transition-all duration-300 focus:-translate-y-0.5"
                    style={{
                      borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.3)' : 'rgba(0, 98, 255, 0.2)',
                      background: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#FFFFFF',
                      color: themeMode === 'dark' ? '#FFFFFF' : '#15173F',
                    }}
                  />
                  <button
                    type="button"
                    onClick={togglePasswordVisibility}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-transform duration-200 hover:scale-110"
                    style={{
                      color: themeMode === 'dark' ? '#8BB5FF' : '#0062FF',
                    }}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Forgot Password */}
              <div className="flex justify-end mb-4">
                <button
                  type="button"
                  className="text-sm font-medium transition-all duration-200 hover:underline hover:opacity-90"
                  style={{
                    color: themeMode === 'dark' ? '#8BB5FF' : '#0062FF',
                  }}
                >
                  Forgot password?
                </button>
              </div>
            </div>

            {/* Sign In Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full py-7 mb-6 text-lg font-semibold rounded-2xl transition-all duration-300 hover:-translate-y-0.5"
              style={{
                background: themeMode === 'dark'
                  ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                  : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                boxShadow: themeMode === 'dark'
                  ? '0 8px 20px rgba(91, 141, 239, 0.3)'
                  : '0 8px 20px rgba(0, 98, 255, 0.2)',
                opacity: loading ? 0.7 : 1,
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.boxShadow = themeMode === 'dark'
                    ? '0 12px 28px rgba(91, 141, 239, 0.4)'
                    : '0 12px 28px rgba(0, 98, 255, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = themeMode === 'dark'
                  ? '0 8px 20px rgba(91, 141, 239, 0.3)'
                  : '0 8px 20px rgba(0, 98, 255, 0.2)';
              }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>

            {/* Divider */}
            <div className="relative mb-6">
              <Separator
                style={{
                  backgroundColor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)',
                }}
              />
              <span
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 text-sm"
                style={{
                  color: themeMode === 'dark' ? '#9CA3AF' : '#6B7280',
                  background: themeMode === 'dark' ? '#121432' : '#FFFFFF',
                }}
              >
                Or continue with
              </span>
            </div>

            {/* Google Sign In Button */}
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={handleGoogleLogin}
              className="w-full py-7 text-lg font-medium rounded-2xl border-2 transition-all duration-300 hover:-translate-y-0.5"
              style={{
                borderColor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)',
                color: themeMode === 'dark' ? '#FFFFFF' : '#15173F',
                backgroundColor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.backgroundColor = themeMode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)';
                  e.currentTarget.style.borderColor = themeMode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = themeMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)';
                e.currentTarget.style.borderColor = themeMode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)';
              }}
            >
              <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </Button>
          </form>

          {/* Sign Up Link */}
          <div className="mt-8 text-center animate-fadeIn" style={{ animationDelay: '0.3s' }}>
            <p
              className="text-sm"
              style={{
                color: themeMode === 'dark' ? '#9CA3AF' : '#6B7280',
              }}
            >
              Don't have an account?{' '}
              <Link
                to="/brand/register"
                className="font-semibold transition-all duration-200 hover:underline"
                style={{
                  color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                }}
              >
                Sign up here
              </Link>
            </p>
          </div>
        </div>

        {/* Admin Login Link */}
        <div className="text-center mt-8 animate-fadeIn" style={{ animationDelay: '0.4s' }}>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-2 text-sm transition-all duration-200 hover:-translate-y-0.5"
            style={{
              color: themeMode === 'dark' ? '#9CA3AF' : '#6B7280',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = themeMode === 'dark' ? '#D1D5DB' : '#374151';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = themeMode === 'dark' ? '#9CA3AF' : '#6B7280';
            }}
          >
            <ShieldCheck className="w-4 h-4" />
            Admin? Login here
          </Link>
        </div>
      </div>
    </div>
  );
};
