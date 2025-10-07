import React from 'react';
import { Link } from 'react-router-dom';
import {
  Target,
  BarChart3,
  Globe,
  TrendingUp,
  Lightbulb,
  Zap,
  HeadphonesIcon,
  ChevronRight,
  CheckCircle2,
  ThumbsUp,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

const features = [
  {
    icon: Target,
    title: 'Smart Matching',
    description: 'Our advanced algorithms analyze content, engagement, and audience demographics to find influencers that truly align with your brand values and target market.',
  },
  {
    icon: BarChart3,
    title: 'Data-Driven Insights',
    description: 'Get comprehensive analytics on engagement rates, audience overlap, content performance, and ROI predictions to make informed marketing decisions.',
  },
  {
    icon: Globe,
    title: 'Sri Lankan Focus',
    description: 'Specialized database of Sri Lankan YouTube creators with deep local market insights, cultural understanding, and regional engagement patterns.',
  },
];

const stats = [
  { value: '10K+', label: 'Active Influencers', icon: TrendingUp },
  { value: '500+', label: 'Successful Campaigns', icon: Lightbulb },
  { value: '95%', label: 'Client Satisfaction', icon: Zap },
  { value: '24/7', label: 'Support Available', icon: HeadphonesIcon },
];

export const Home: React.FC = () => {
  const { user } = useAuth();
  const { theme: themeMode } = useThemeContext();

  if (user) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="text-center mb-6 relative">
          {/* Background decoration */}
          <div 
            className="absolute top-0 right-[10%] w-1/2 h-full pointer-events-none z-0"
            style={{
              background: themeMode === 'dark'
                ? 'radial-gradient(circle, rgba(91, 141, 239, 0.1) 0%, rgba(91, 141, 239, 0) 70%)'
                : 'radial-gradient(circle, rgba(0, 98, 255, 0.05) 0%, rgba(0, 98, 255, 0) 70%)',
            }}
          />
          
          <h1 className="text-4xl md:text-5xl font-bold mb-3 animate-[fadeIn_0.8s_ease-out] relative z-10">
            Welcome back to{' '}
            <span 
              className="bg-gradient-to-r from-[#5B8DEF] to-[#8DB5FF] dark:from-[#5B8DEF] dark:to-[#8DB5FF] bg-clip-text text-transparent"
              style={{
                textShadow: themeMode === 'dark'
                  ? '0 0 30px rgba(91, 141, 239, 0.3)'
                  : '0 0 30px rgba(0, 98, 255, 0.1)',
              }}
            >
              InfluesCO
            </span>
            !
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-6 animate-[fadeIn_0.8s_ease-out_0.2s_both] relative z-10 leading-relaxed">
            Your data-driven platform for finding ideal YouTube influencers in Sri Lanka
          </p>
          
          <div 
            className="p-8 max-w-md mx-auto rounded-2xl text-center relative overflow-hidden animate-[scaleIn_0.5s_ease-out_0.4s_both] z-10"
            style={{
              background: themeMode === 'dark'
                ? 'linear-gradient(135deg, rgba(91, 141, 239, 0.9) 0%, rgba(99, 102, 241, 0.8) 100%)'
                : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
              boxShadow: themeMode === 'dark'
                ? '0 10px 40px rgba(91, 141, 239, 0.3)'
                : '0 10px 40px rgba(0, 98, 255, 0.2)',
            }}
          >
            {/* Shimmer effect */}
            <div 
              className="absolute top-0 left-0 right-0 h-full animate-[shimmer_3s_infinite]"
              style={{
                background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0) 100%)',
                transform: 'translateX(-100%)',
              }}
            />
            
            <Avatar className="w-20 h-20 mx-auto mb-3 transition-all duration-300 hover:scale-105">
              <AvatarFallback 
                className="text-2xl font-bold"
                style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  color: themeMode === 'dark' ? '#2A5DC5' : '#0045CB',
                }}
              >
                {user.full_name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <h2 className="text-xl font-semibold mb-3 text-white">
              {user.full_name}
            </h2>
            
            <div className="mb-3">
              <Badge 
                className="py-1 px-3 rounded-full border border-white/30 font-bold text-white"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                }}
              >
                {user.role.toUpperCase()}
              </Badge>
            </div>
            
            <div className="relative z-10">
              {user.role === 'brand' && (
                <Button
                  asChild
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-gray-100 px-6 py-3 rounded-xl font-semibold shadow-lg transition-all duration-300 hover:-translate-y-1"
                >
                  <Link to="/brand/dashboard">
                    Go to Dashboard
                  </Link>
                </Button>
              )}
              {user.role === 'admin' && (
                <Button
                  asChild
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-gray-100 px-6 py-3 rounded-xl font-semibold shadow-lg transition-all duration-300 hover:-translate-y-1"
                >
                  <Link to="/admin/dashboard">
                    Go to Admin Panel
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden relative">
      {/* Background Decorations */}
      <div 
        className="absolute top-0 right-0 w-1/2 h-full pointer-events-none z-0"
        style={{
          background: themeMode === 'dark'
            ? 'radial-gradient(circle at 70% 20%, rgba(91, 141, 239, 0.1) 0%, rgba(91, 141, 239, 0) 50%)'
            : 'radial-gradient(circle at 70% 20%, rgba(0, 98, 255, 0.05) 0%, rgba(0, 98, 255, 0) 50%)',
        }}
      />
      
      <div 
        className="absolute bottom-[10%] left-[5%] w-2/5 h-3/5 pointer-events-none z-0"
        style={{
          background: themeMode === 'dark'
            ? 'radial-gradient(circle at 30% 70%, rgba(99, 102, 241, 0.08) 0%, rgba(99, 102, 241, 0) 50%)'
            : 'radial-gradient(circle at 30% 70%, rgba(99, 102, 241, 0.04) 0%, rgba(99, 102, 241, 0) 50%)',
        }}
      />

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-12 md:py-16 relative z-10 max-w-7xl">
        <div className="text-center mb-12 md:mb-16 animate-[fadeIn_0.8s_ease-out]">
          <h1 className="text-4xl md:text-7xl font-bold leading-tight mb-6 max-w-5xl mx-auto">
            Find Perfect YouTube Influencers{' '}
            <span 
              className="relative inline-block bg-gradient-to-r from-[#0062FF] to-[#5B8DEF] dark:from-[#5B8DEF] dark:to-[#8DB5FF] bg-clip-text text-transparent"
              style={{
                textShadow: themeMode === 'dark'
                  ? '0 0 30px rgba(91, 141, 239, 0.3)'
                  : '0 0 30px rgba(0, 98, 255, 0.1)',
              }}
            >
              in Sri Lanka
              <div 
                className="absolute bottom-0 left-[5%] w-[90%] h-1 rounded-sm"
                style={{
                  background: themeMode === 'dark'
                    ? 'linear-gradient(90deg, rgba(91, 141, 239, 0) 0%, rgba(91, 141, 239, 0.8) 50%, rgba(91, 141, 239, 0) 100%)'
                    : 'linear-gradient(90deg, rgba(0, 98, 255, 0) 0%, rgba(0, 98, 255, 0.5) 50%, rgba(0, 98, 255, 0) 100%)',
                }}
              />
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8 leading-relaxed animate-[fadeIn_0.8s_ease-out_0.2s_both]">
            InfluesCO is a data-driven platform designed to help marketers in Sri Lanka
            find the <span className={`font-bold ${themeMode === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>ideal YouTube influencers</span> for their brand campaigns.
            Move beyond simple popularity metrics to find the <span className={`font-bold ${themeMode === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>perfect fit</span>.
          </p>

          <div className="flex gap-4 justify-center flex-wrap animate-[fadeIn_0.8s_ease-out_0.4s_both]">
            <Button
              asChild
              size="lg"
              className="px-8 py-6 text-lg rounded-xl font-semibold transition-all duration-300 hover:-translate-y-1"
              style={{
                background: themeMode === 'dark'
                  ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                  : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                boxShadow: themeMode === 'dark'
                  ? '0 10px 25px rgba(91, 141, 239, 0.3)'
                  : '0 10px 25px rgba(0, 98, 255, 0.2)',
              }}
            >
              <Link to="/brand/register" className="flex items-center gap-2">
                Get Started Free
                <ChevronRight className="w-5 h-5" />
              </Link>
            </Button>
            
            <Button
              asChild
              variant="outline"
              size="lg"
              className="px-8 py-6 text-lg rounded-xl font-semibold border-2 transition-all duration-300 hover:-translate-y-1"
              style={{
                borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.5)' : 'rgba(0, 98, 255, 0.5)',
                color: themeMode === 'dark' ? '#8DB5FF' : '#0062FF',
              }}
            >
              <Link to="/brand/login">
                Sign In
              </Link>
            </Button>
          </div>

          <p className="text-sm text-muted-foreground mt-4 animate-[fadeIn_0.8s_ease-out_0.6s_both]">
            Already an admin?{' '}
            <Link to="/admin/login" className={themeMode === 'dark' ? 'text-blue-400 hover:underline' : 'text-blue-600 hover:underline'}>
              Admin Login
            </Link>
          </p>
        </div>

        {/* Features Section */}
        <div className="relative py-8">
          <div 
            className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-1 rounded-full"
            style={{
              background: themeMode === 'dark'
                ? 'linear-gradient(90deg, rgba(91, 141, 239, 0), rgba(91, 141, 239, 0.8), rgba(91, 141, 239, 0))'
                : 'linear-gradient(90deg, rgba(0, 98, 255, 0), rgba(0, 98, 255, 0.5), rgba(0, 98, 255, 0))',
            }}
          />
          
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 animate-[fadeIn_0.8s_ease-out]">
            How InfluesCO
            <span className="ml-2 bg-gradient-to-r from-[#0062FF] to-[#5B8DEF] dark:from-[#5B8DEF] dark:to-[#8DB5FF] bg-clip-text text-transparent">
              Works
            </span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-12 md:mb-16">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card 
                  key={index}
                  className="h-full transition-all duration-300 hover:-translate-y-2 overflow-hidden border backdrop-blur-sm"
                  style={{
                    background: themeMode === 'dark' ? 'rgba(28, 33, 70, 0.7)' : 'rgba(255, 255, 255, 0.9)',
                    borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.2)' : 'rgba(0, 98, 255, 0.1)',
                    boxShadow: themeMode === 'dark'
                      ? '0 10px 30px rgba(0, 0, 0, 0.2)'
                      : '0 10px 30px rgba(0, 98, 255, 0.1)',
                    animation: `fadeIn 0.8s ease-out ${0.2 + index * 0.2}s both`,
                  }}
                >
                  {/* Shimmer effect */}
                  <div 
                    className="absolute top-0 left-0 right-0 h-full pointer-events-none"
                    style={{
                      background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0) 100%)',
                      transform: 'translateX(-100%)',
                      animation: `shimmer 3s infinite ${index * 1}s`,
                    }}
                  />
                  
                  <CardContent className="p-6 text-center h-full flex flex-col">
                    <div 
                      className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                      style={{
                        background: themeMode === 'dark'
                          ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                          : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                        boxShadow: themeMode === 'dark'
                          ? '0 0 0 6px rgba(91, 141, 239, 0.15)'
                          : '0 0 0 6px rgba(0, 98, 255, 0.08)',
                      }}
                    >
                      <Icon className="w-10 h-10 text-white" />
                    </div>
                    
                    <h3 className="text-2xl font-bold mb-3">
                      {feature.title}
                    </h3>
                    
                    <p className="text-muted-foreground leading-relaxed flex-grow mb-4">
                      {feature.description}
                    </p>
                    
                    <Button 
                      variant="ghost" 
                      className="mt-auto w-fit mx-auto transition-all duration-200 hover:translate-x-1"
                    >
                      Learn more
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Stats Section */}
        <div 
          className="py-12 px-6 md:px-8 rounded-3xl border relative overflow-hidden backdrop-blur-sm animate-[fadeIn_0.8s_ease-out] mb-12 md:mb-16"
          style={{
            background: themeMode === 'dark'
              ? 'linear-gradient(135deg, rgba(91, 141, 239, 0.15) 0%, rgba(99, 102, 241, 0.1) 100%)'
              : 'linear-gradient(135deg, rgba(0, 98, 255, 0.05) 0%, rgba(99, 102, 241, 0.05) 100%)',
            borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.2)' : 'rgba(0, 98, 255, 0.1)',
          }}
        >
          {/* Shimmer effect */}
          <div 
            className="absolute top-0 left-0 right-0 h-full pointer-events-none"
            style={{
              background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0) 100%)',
              transform: 'translateX(-100%)',
              animation: 'shimmer 5s infinite',
            }}
          />
          
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-8 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            Trusted by Industry Leaders
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  className="text-center"
                  style={{
                    animation: `fadeIn 0.8s ease-out ${0.2 + index * 0.15}s both`,
                  }}
                >
                  <div 
                    className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 hover:-translate-y-1"
                    style={{
                      backgroundColor: themeMode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0, 98, 255, 0.08)',
                      color: themeMode === 'dark' ? '#8DB5FF' : '#0062FF',
                      boxShadow: themeMode === 'dark'
                        ? '0 0 0 6px rgba(255, 255, 255, 0.05)'
                        : '0 0 0 6px rgba(0, 98, 255, 0.03)',
                    }}
                  >
                    <Icon className="w-8 h-8 md:w-10 md:h-10" />
                  </div>
                  
                  <div 
                    className="text-4xl md:text-5xl font-bold mb-2"
                    style={{
                      color: themeMode === 'dark' ? '#8DB5FF' : '#0062FF',
                    }}
                  >
                    {stat.value}
                  </div>
                  
                  <div className="text-base md:text-lg font-medium text-muted-foreground">
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-10 md:mt-12 animate-[fadeIn_0.8s_ease-out]">
          <div 
            className="p-8 md:p-12 rounded-3xl border relative overflow-hidden"
            style={{
              background: themeMode === 'dark'
                ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
              borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
              boxShadow: themeMode === 'dark'
                ? '0 20px 40px rgba(0, 0, 0, 0.2)'
                : '0 20px 40px rgba(0, 98, 255, 0.1)',
            }}
          >
            <div 
              className="absolute top-0 right-0 w-72 h-72 pointer-events-none z-0"
              style={{
                background: themeMode === 'dark'
                  ? 'radial-gradient(circle, rgba(91, 141, 239, 0.08) 0%, rgba(91, 141, 239, 0) 70%)'
                  : 'radial-gradient(circle, rgba(0, 98, 255, 0.04) 0%, rgba(0, 98, 255, 0) 70%)',
              }}
            />
            
            <div className="relative z-10">
              <ThumbsUp 
                className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 opacity-90"
                style={{
                  color: themeMode === 'dark' ? '#8DB5FF' : '#0062FF',
                  filter: themeMode === 'dark'
                    ? 'drop-shadow(0 0 10px rgba(91, 141, 239, 0.5))'
                    : 'drop-shadow(0 0 15px rgba(0, 98, 255, 0.2))',
                }}
              />
              
              <h2 className="text-3xl md:text-4xl font-bold mb-3">
                Ready to Transform Your Marketing?
              </h2>
              
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
                Join hundreds of successful brands who have discovered their
                <span 
                  className="font-bold mx-1"
                  style={{
                    color: themeMode === 'dark' ? '#8DB5FF' : '#0062FF',
                  }}
                >
                  perfect influencer matches
                </span>
                through our platform.
              </p>
              
              <div className="flex justify-center gap-3 flex-wrap">
                <Button
                  asChild
                  size="lg"
                  className="px-8 py-6 text-lg md:text-xl rounded-xl font-semibold transition-all duration-300 hover:-translate-y-1"
                  style={{
                    background: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                    boxShadow: themeMode === 'dark'
                      ? '0 10px 25px rgba(91, 141, 239, 0.3)'
                      : '0 10px 25px rgba(0, 98, 255, 0.2)',
                  }}
                >
                  <Link to="/brand/register" className="flex items-center gap-2">
                    Start Your Free Trial
                    <CheckCircle2 className="w-5 h-5" />
                  </Link>
                </Button>
                
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="px-8 py-6 text-lg md:text-xl rounded-xl font-semibold border-2 transition-all duration-300 hover:-translate-y-1"
                  style={{
                    borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.4)' : 'rgba(0, 98, 255, 0.3)',
                    color: themeMode === 'dark' ? '#8DB5FF' : '#0062FF',
                  }}
                >
                  <Link to="/brand/login">
                    Learn More
                  </Link>
                </Button>
              </div>
              
              <p className="text-sm text-muted-foreground mt-6">
                No credit card required • Free 14-day trial • Cancel anytime
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
