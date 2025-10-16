import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  User, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle, 
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

// Enhanced form validation schema
const registerSchema = z.object({
  fullName: z.string()
    .min(1, 'Full name is required')
    .min(2, 'Full name must be at least 2 characters')
    .max(50, 'Full name must be less than 50 characters'),
  email: z.string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z.string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password must be less than 100 characters'),
  confirmPassword: z.string()
    .min(1, 'Please confirm your password'),
  agreeToTerms: z.boolean()
    .refine((val) => val === true, 'You must agree to the terms and conditions'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

// Password strength calculation
const calculatePasswordStrength = (password: string): number => {
  let strength = 0;
  if (password.length >= 8) strength += 20;
  if (password.length >= 12) strength += 20;
  if (/[A-Z]/.test(password)) strength += 20;
  if (/[a-z]/.test(password)) strength += 20;
  if (/[0-9]/.test(password)) strength += 10;
  if (/[^A-Za-z0-9]/.test(password)) strength += 10;
  return Math.min(strength, 100);
};

export const BrandRegister: React.FC = () => {
  const { user, register, googleLogin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [emailValid, setEmailValid] = useState(false);
  const [passwordValid, setPasswordValid] = useState(false);
  const [passwordsMatch, setPasswordsMatch] = useState(false);
  const [nameValid, setNameValid] = useState(false);

  // Initialize form with react-hook-form
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      agreeToTerms: false,
    },
  });

  // Watch form values for real-time validation
  const watchedName = form.watch('fullName');
  const watchedEmail = form.watch('email');
  const watchedPassword = form.watch('password');
  const watchedConfirmPassword = form.watch('confirmPassword');

  // Page load animation
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // Real-time password strength calculation
  useEffect(() => {
    if (watchedPassword) {
      const strength = calculatePasswordStrength(watchedPassword);
      setPasswordStrength(strength);
      setPasswordValid(watchedPassword.length >= 8);
    } else {
      setPasswordStrength(0);
      setPasswordValid(false);
    }
  }, [watchedPassword]);

  // Real-time email validation
  useEffect(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    setEmailValid(emailRegex.test(watchedEmail));
  }, [watchedEmail]);

  // Real-time name validation
  useEffect(() => {
    setNameValid(watchedName.length >= 2);
  }, [watchedName]);

  // Real-time password match validation
  useEffect(() => {
    setPasswordsMatch(watchedPassword === watchedConfirmPassword && watchedConfirmPassword.length > 0);
  }, [watchedPassword, watchedConfirmPassword]);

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

  const getPasswordStrengthText = (strength: number) => {
    if (strength < 30) return 'Weak';
    if (strength < 60) return 'Fair';
    if (strength < 80) return 'Good';
    return 'Strong';
  };

  const isFormValid = nameValid && emailValid && passwordValid && passwordsMatch && agreeToTerms;

  return (
    <div className={`min-h-screen flex flex-col lg:flex-row overflow-hidden transition-all duration-500 ${
      isExiting ? 'animate-page-fade-out' : 'animate-page-fade-in'
    }`}>
      {/* Left Panel - Premium Form Experience */}
      <div className="flex-1 lg:w-1/2 xl:w-3/5 flex items-center justify-center p-3 sm:p-4 lg:p-6 xl:p-8 relative">
        {/* Sophisticated Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background/98 to-background/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.03),transparent_50%)]" />
        
        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-r from-emerald-500/5 to-cyan-500/5 rounded-full blur-3xl" />

        <div className={`w-full max-w-md transition-all duration-1000 relative z-10 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* Premium Header */}
          <motion.div 
            className="text-center mb-6 lg:mb-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.h1 
              className="text-3xl md:text-4xl font-black mb-3 tracking-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <span className="block text-foreground">Create Your</span>
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600">
                Brand Account
              </span>
            </motion.h1>
            
            <motion.p 
              className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              Join 500+ brands using AI-powered insights to discover, analyze, and partner with Sri Lankan YouTube creators.
            </motion.p>
          </motion.div>

          {/* Premium Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <Card className="border-0 shadow-2xl overflow-hidden">
              <CardContent className="p-6 lg:p-8">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Alert variant="destructive" className="mb-6 rounded-xl border-red-200 bg-red-50 dark:bg-red-950">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription className="font-medium">{error}</AlertDescription>
                    </Alert>
                  </motion.div>
                )}

                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {/* Full Name Field with Real-time Validation */}
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-semibold flex items-center gap-2">
                            Full Name
                            {watchedName && (
                              <AnimatePresence>
                                {nameValid ? (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0 }}
                                  >
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                  </motion.div>
                                ) : (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0 }}
                                  >
                                    <AlertCircle className="w-4 h-4 text-red-500" />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            )}
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                              <Input
                                {...field}
                                type="text"
                                placeholder="Enter your full name"
                                className="pl-12 h-12 rounded-xl border-2 transition-all duration-200 focus:scale-[1.01] text-base"
                                style={{
                                  borderColor: nameValid ? 'rgba(34, 197, 94, 0.3)' : watchedName ? 'rgba(239, 68, 68, 0.3)' : 'rgba(156, 163, 175, 0.3)',
                                  background: 'rgba(255, 255, 255, 0.8)',
                                }}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Email Field with Real-time Validation */}
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-semibold flex items-center gap-2">
                            Business Email
                            {watchedEmail && (
                              <AnimatePresence>
                                {emailValid ? (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0 }}
                                  >
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                  </motion.div>
                                ) : (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0 }}
                                  >
                                    <AlertCircle className="w-4 h-4 text-red-500" />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            )}
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                              <Input
                                {...field}
                                type="email"
                                placeholder="Enter your business email"
                                className="pl-12 h-12 rounded-xl border-2 transition-all duration-200 focus:scale-[1.01] text-base"
                                style={{
                                  borderColor: emailValid ? 'rgba(34, 197, 94, 0.3)' : watchedEmail ? 'rgba(239, 68, 68, 0.3)' : 'rgba(156, 163, 175, 0.3)',
                                  background: 'rgba(255, 255, 255, 0.8)',
                                }}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Password Field with Strength Indicator */}
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-semibold flex items-center gap-2">
                            Password
                            {watchedPassword && (
                              <AnimatePresence>
                                {passwordValid ? (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0 }}
                                  >
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                  </motion.div>
                                ) : (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0 }}
                                  >
                                    <AlertCircle className="w-4 h-4 text-red-500" />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            )}
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                              <Input
                                {...field}
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Create a strong password (min 8 characters)"
                                className="pl-12 pr-12 h-12 rounded-xl border-2 transition-all duration-200 focus:scale-[1.01] text-base"
                                style={{
                                  borderColor: passwordValid ? 'rgba(34, 197, 94, 0.3)' : watchedPassword ? 'rgba(239, 68, 68, 0.3)' : 'rgba(156, 163, 175, 0.3)',
                                  background: 'rgba(255, 255, 255, 0.8)',
                                }}
                              />
                              <button
                                type="button"
                                onClick={togglePasswordVisibility}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 transition-all duration-200 hover:scale-110 text-muted-foreground hover:text-foreground"
                              >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                              </button>
                            </div>
                          </FormControl>
                          
                          {/* Password Strength Indicator */}
                          {watchedPassword && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-2"
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <Progress 
                                  value={passwordStrength} 
                                  className="flex-1 h-2"
                                />
                                <span className="text-xs font-medium text-muted-foreground">
                                  {getPasswordStrengthText(passwordStrength)}
                                </span>
                              </div>
                            </motion.div>
                          )}
                          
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
                          <FormLabel className="text-sm font-semibold flex items-center gap-2">
                            Confirm Password
                            {watchedConfirmPassword && (
                              <AnimatePresence>
                                {passwordsMatch ? (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0 }}
                                  >
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                  </motion.div>
                                ) : (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0 }}
                                  >
                                    <AlertCircle className="w-4 h-4 text-red-500" />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            )}
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                              <Input
                                {...field}
                                type={showConfirmPassword ? 'text' : 'password'}
                                placeholder="Confirm your password"
                                className="pl-12 pr-12 h-12 rounded-xl border-2 transition-all duration-200 focus:scale-[1.01] text-base"
                                style={{
                                  borderColor: passwordsMatch ? 'rgba(34, 197, 94, 0.3)' : watchedConfirmPassword ? 'rgba(239, 68, 68, 0.3)' : 'rgba(156, 163, 175, 0.3)',
                                  background: 'rgba(255, 255, 255, 0.8)',
                                }}
                              />
                              <button
                                type="button"
                                onClick={toggleConfirmPasswordVisibility}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 transition-all duration-200 hover:scale-110 text-muted-foreground hover:text-foreground"
                              >
                                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Terms and Conditions */}
                    <FormField
                      control={form.control}
                      name="agreeToTerms"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-start space-x-3">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={(checked) => {
                                  field.onChange(checked);
                                  setAgreeToTerms(checked as boolean);
                                }}
                                className="mt-1"
                              />
                            </FormControl>
                            <div className="space-y-1">
                              <FormLabel className="text-sm font-medium cursor-pointer">
                                I agree to the{' '}
                                <button
                                  type="button"
                                  className="text-primary hover:text-primary/80 underline"
                                >
                                  Terms of Service
                                </button>
                                {' '}and{' '}
                                <button
                                  type="button"
                                  className="text-primary hover:text-primary/80 underline"
                                >
                                  Privacy Policy
                                </button>
                              </FormLabel>
                              <FormMessage />
                            </div>
                          </div>
                        </FormItem>
                      )}
                    />

                    {/* Premium Create Account Button */}
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Button
                        type="submit"
                        disabled={loading || !isFormValid}
                        className="w-full h-12 text-base font-bold rounded-xl transition-all duration-300 hover:shadow-xl group relative overflow-hidden"
                        style={{
                          background: isFormValid
                            ? 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)'
                            : 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)',
                          boxShadow: isFormValid
                            ? '0 10px 25px rgba(59, 130, 246, 0.3)'
                            : '0 5px 15px rgba(0, 0, 0, 0.1)',
                        }}
                      >
                        {loading ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            <span>Creating Account...</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center space-x-2">
                            <span>Create Brand Account</span>
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                          </div>
                        )}
                      </Button>
                    </motion.div>
                  </form>
                </Form>

                {/* Premium Divider */}
                <div className="relative my-8">
                  <Separator className="bg-gradient-to-r from-transparent via-border to-transparent" />
                  <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 px-4 text-sm font-medium text-muted-foreground bg-background">
                    Or continue with
                  </span>
                </div>

                {/* Premium Google Sign In */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    type="button"
                    variant="outline"
                    disabled={loading}
                    onClick={handleGoogleLogin}
                    className="w-full h-12 text-base font-semibold rounded-xl border-2 transition-all duration-300 hover:shadow-lg group"
                  >
                    <div className="flex items-center justify-center space-x-3">
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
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
                      <span>Continue with Google</span>
                    </div>
                  </Button>
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Sign In Link */}
          <motion.div 
            className="mt-8 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
          >
            <p className="text-sm text-muted-foreground">
              Already have an account?{' '}
              <button
                onClick={() => handleNavigation('/brand/login')}
                className="font-semibold text-primary hover:text-primary/80 transition-colors duration-200 hover:underline"
              >
                Sign in here
              </button>
            </p>
          </motion.div>

          {/* Admin Login Link */}
          <motion.div 
            className="text-center mt-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.0 }}
          >
            <button
              onClick={() => handleNavigation('/admin/login')}
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 hover:opacity-80"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin? Login here
            </button>
          </motion.div>
        </div>
      </div>

      {/* Right Panel - Premium Visual Experience */}
      <div className="relative lg:w-1/2 xl:w-2/5 min-h-screen">
        {/* Background Image with Ken Burns Effect */}
        <div 
          className="absolute inset-0 w-full h-full bg-gray-900"
          style={{
            backgroundImage: `url('/images/register.webp')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            minHeight: '100vh'
          }}
        />
        
        {/* Sophisticated Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
        
        {/* Animated Background Elements */}
        <div className="absolute inset-0 z-5">
          <motion.div 
            className="absolute top-20 right-20 w-96 h-96 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-3xl"
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div 
            className="absolute bottom-20 left-20 w-80 h-80 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 rounded-full blur-3xl"
            animate={{ 
              scale: [1.2, 1, 1.2],
              opacity: [0.4, 0.7, 0.4]
            }}
            transition={{ duration: 6, repeat: Infinity, delay: 2 }}
          />
        </div>

        {/* Floating Elements */}
        <div className="absolute top-1/4 right-8 w-2 h-2 bg-blue-400 rounded-full animate-ping" />
        <div className="absolute bottom-1/3 left-12 w-1 h-1 bg-purple-400 rounded-full animate-pulse" />
        
      </div>
    </div>
  );
};