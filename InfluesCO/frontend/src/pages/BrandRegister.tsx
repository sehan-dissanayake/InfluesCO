import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

// Form validation schema
const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export const BrandRegister: React.FC = () => {
  const { user, register, googleLogin } = useAuth();
  const { theme: themeMode } = useThemeContext();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  // Initialize form with react-hook-form
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  // Page load animation
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  if (user) {
    return <Navigate to="/brand/dashboard" replace />;
  }

  const onSubmit = async (values: RegisterFormValues) => {
    setLoading(true);
    setError('');
    
    try {
      await register(values.email, values.password, values.fullName);
    } catch (error: any) {
      setError(error.message || 'Registration failed. Please try again.');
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

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleNavigation = (path: string) => {
    setIsExiting(true);
    setTimeout(() => {
      window.location.href = path;
    }, 300);
  };

  return (
    <div className={`h-screen flex flex-col lg:flex-row overflow-hidden transition-all duration-500 ${
      isExiting ? 'animate-page-fade-out' : 'animate-page-fade-in'
    }`}>
      {/* Left Panel - Form Experience */}
      <div className="flex-1 lg:w-1/2 xl:w-3/5 flex items-center justify-center p-3 sm:p-4 lg:p-6 xl:p-8">
        <div className={`w-full max-w-md transition-all duration-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* Header */}
          <div className="text-center mb-4 lg:mb-6">
            <h2 className="text-xl lg:text-2xl font-bold mb-1" style={{ color: themeMode === 'dark' ? '#FFFFFF' : '#15173F' }}>
              Create Brand Account
            </h2>
            <p className="text-sm lg:text-base" style={{ color: themeMode === 'dark' ? '#9CA3AF' : '#6B7280' }}>
              Join{' '}
              <span
                className="font-bold"
                style={{
                  color: themeMode === 'dark' ? '#8BB5FF' : '#0062FF',
                }}
              >
                InfluesCO
              </span>{' '}
              to find perfect influencers for your brand
            </p>
          </div>

          {/* Form Card */}
          <Card className="border-0 shadow-2xl" style={{
            background: themeMode === 'dark' 
              ? 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)'
              : 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
            boxShadow: themeMode === 'dark'
              ? '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
              : '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
          }}>
            <CardContent className="p-4 lg:p-6">
              {error && (
                <Alert variant="destructive" className="mb-4 rounded-xl">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 lg:space-y-4">
                  {/* Full Name Field */}
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium" style={{ color: themeMode === 'dark' ? '#D1D5DB' : '#374151' }}>
                          Full Name
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: themeMode === 'dark' ? '#8BB5FF' : '#0062FF' }} />
                            <Input
                              {...field}
                              type="text"
                              placeholder="Enter your full name"
                              className="pl-10 h-9 lg:h-10 rounded-lg border-2 transition-all duration-200 focus:scale-[1.01] text-sm"
                              style={{
                                borderColor: themeMode === 'dark' ? 'rgba(139, 181, 255, 0.3)' : 'rgba(0, 98, 255, 0.2)',
                                background: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#FFFFFF',
                                color: themeMode === 'dark' ? '#FFFFFF' : '#15173F',
                              }}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Email Field */}
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium" style={{ color: themeMode === 'dark' ? '#D1D5DB' : '#374151' }}>
                          Email Address
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: themeMode === 'dark' ? '#8BB5FF' : '#0062FF' }} />
                            <Input
                              {...field}
                              type="email"
                              placeholder="Enter your email"
                              className="pl-10 h-9 lg:h-10 rounded-lg border-2 transition-all duration-200 focus:scale-[1.01] text-sm"
                              style={{
                                borderColor: themeMode === 'dark' ? 'rgba(139, 181, 255, 0.3)' : 'rgba(0, 98, 255, 0.2)',
                                background: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#FFFFFF',
                                color: themeMode === 'dark' ? '#FFFFFF' : '#15173F',
                              }}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Password Field */}
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium" style={{ color: themeMode === 'dark' ? '#D1D5DB' : '#374151' }}>
                          Password
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: themeMode === 'dark' ? '#8BB5FF' : '#0062FF' }} />
                            <Input
                              {...field}
                              type={showPassword ? 'text' : 'password'}
                              placeholder="Create a password (min 8 characters)"
                              className="pl-10 pr-10 h-9 lg:h-10 rounded-lg border-2 transition-all duration-200 focus:scale-[1.01] text-sm"
                              style={{
                                borderColor: themeMode === 'dark' ? 'rgba(139, 181, 255, 0.3)' : 'rgba(0, 98, 255, 0.2)',
                                background: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#FFFFFF',
                                color: themeMode === 'dark' ? '#FFFFFF' : '#15173F',
                              }}
                            />
                            <button
                              type="button"
                              onClick={togglePasswordVisibility}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 transition-all duration-200 hover:scale-110"
                              style={{ color: themeMode === 'dark' ? '#8BB5FF' : '#0062FF' }}
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Confirm Password Field */}
                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium" style={{ color: themeMode === 'dark' ? '#D1D5DB' : '#374151' }}>
                          Confirm Password
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: themeMode === 'dark' ? '#8BB5FF' : '#0062FF' }} />
                            <Input
                              {...field}
                              type={showConfirmPassword ? 'text' : 'password'}
                              placeholder="Confirm your password"
                              className="pl-10 pr-10 h-9 lg:h-10 rounded-lg border-2 transition-all duration-200 focus:scale-[1.01] text-sm"
                              style={{
                                borderColor: themeMode === 'dark' ? 'rgba(139, 181, 255, 0.3)' : 'rgba(0, 98, 255, 0.2)',
                                background: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#FFFFFF',
                                color: themeMode === 'dark' ? '#FFFFFF' : '#15173F',
                              }}
                            />
                            <button
                              type="button"
                              onClick={toggleConfirmPasswordVisibility}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 transition-all duration-200 hover:scale-110"
                              style={{ color: themeMode === 'dark' ? '#8BB5FF' : '#0062FF' }}
                            >
                              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Create Account Button */}
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-9 lg:h-10 text-sm lg:text-base font-semibold rounded-lg transition-all duration-300 hover:scale-[1.01] hover:shadow-lg"
                    style={{
                      background: themeMode === 'dark'
                        ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                        : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                      boxShadow: themeMode === 'dark'
                        ? '0 10px 25px rgba(91, 141, 239, 0.3)'
                        : '0 10px 25px rgba(0, 98, 255, 0.2)',
                    }}
                  >
                    {loading ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Creating Account...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <span>Create Account</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    )}
                  </Button>
                </form>
              </Form>

              {/* Divider */}
              <div className="relative my-6">
                <Separator className="bg-gradient-to-r from-transparent via-gray-300 to-transparent" />
                <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 px-3 text-xs font-medium" style={{ 
                  color: themeMode === 'dark' ? '#9CA3AF' : '#6B7280',
                  background: themeMode === 'dark' ? '#1a1a2e' : '#ffffff'
                }}>
                  Or continue with
                </span>
              </div>

              {/* Google Sign In */}
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={handleGoogleLogin}
                className="w-full h-9 lg:h-10 text-sm lg:text-base font-medium rounded-lg border-2 transition-all duration-300 hover:scale-[1.01] hover:shadow-lg"
                style={{
                  borderColor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
                  color: themeMode === 'dark' ? '#FFFFFF' : '#15173F',
                  backgroundColor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                }}
              >
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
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

              {/* Sign In Link */}
              <div className="mt-6 text-center">
                <p className="text-xs" style={{ color: themeMode === 'dark' ? '#9CA3AF' : '#6B7280' }}>
                  Already have an account?{' '}
                  <button
                    onClick={() => handleNavigation('/brand/login')}
                    className="font-semibold transition-all duration-200 hover:underline"
                    style={{ color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF' }}
                  >
                    Sign in here
                  </button>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Admin Login Link */}
          <div className="text-center mt-6">
            <button
              onClick={() => handleNavigation('/admin/login')}
              className="inline-flex items-center gap-2 text-xs transition-all duration-200 hover:opacity-80"
              style={{ color: themeMode === 'dark' ? '#9CA3AF' : '#6B7280' }}
            >
              <ShieldCheck className="w-3 h-3" />
              Admin? Login here
            </button>
          </div>
        </div>
      </div>

      {/* Right Panel - Visual Experience */}
      <div className="relative lg:w-1/2 xl:w-2/5 h-48 lg:h-screen">
        {/* Background Image with Ken Burns Effect */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat animate-ken-burns"
          style={{
            backgroundImage: `url('/images/register.png')`,
          }}
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/40 via-black/20 to-transparent" />
        
        {/* Floating Elements */}
        <div className="absolute top-1/4 right-8 w-2 h-2 bg-blue-400 rounded-full animate-ping" />
        <div className="absolute bottom-1/3 left-12 w-1 h-1 bg-purple-400 rounded-full animate-pulse" />
      </div>
    </div>
  );
};