import React from 'react';
import {
  Megaphone,
  UserPlus,
  TrendingUp,
  Search,
  Edit,
  BarChart3,
  CheckCircle,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export const BrandDashboard: React.FC = () => {
  const { user } = useAuth();
  const { theme: themeMode } = useThemeContext();

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background decoration */}
      <div
        className="absolute top-[10%] right-[5%] w-[40%] h-[60%] pointer-events-none z-0"
        style={{
          background: themeMode === 'dark'
            ? 'radial-gradient(circle, rgba(91, 141, 239, 0.08) 0%, rgba(91, 141, 239, 0) 70%)'
            : 'radial-gradient(circle, rgba(0, 98, 255, 0.04) 0%, rgba(0, 98, 255, 0) 70%)',
        }}
      />

      <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
        {/* Header Section */}
        <div className="mb-6 animate-[fadeIn_0.8s_ease-out]">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">
            Brand Dashboard
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl leading-relaxed animate-[fadeIn_0.8s_ease-out_0.2s_both]">
            Welcome back,{' '}
            <span
              className={
                themeMode === 'dark'
                  ? 'font-bold text-[#5B8DEF]'
                  : 'font-bold text-[#0062FF]'
              }
            >
              {user?.full_name}
            </span>
            ! Find the perfect influencers for your campaigns.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {/* Active Campaigns Card */}
          <Card
            className="h-full transition-all duration-300 hover:-translate-y-1"
            style={{
              background: themeMode === 'dark'
                ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
              borderColor: themeMode === 'dark'
                ? 'rgba(91, 141, 239, 0.15)'
                : 'rgba(0, 98, 255, 0.08)',
              boxShadow: themeMode === 'dark'
                ? '0 4px 6px rgba(0, 0, 0, 0.3)'
                : '0 2px 4px rgba(0, 0, 0, 0.1)',
            }}
          >
            <CardContent className="p-8 text-center">
              <Avatar
                className="w-16 h-16 mx-auto mb-4"
                style={{
                  background: themeMode === 'dark'
                    ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                    : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                }}
              >
                <AvatarFallback className="bg-transparent">
                  <Megaphone className="w-6 h-6 text-white" />
                </AvatarFallback>
              </Avatar>
              <h3 className="text-lg font-semibold mb-1">Active Campaigns</h3>
              <p
                className="text-4xl font-bold mb-2"
                style={{
                  color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                }}
              >
                0
              </p>
              <p className="text-sm text-muted-foreground">
                No active campaigns yet
              </p>
            </CardContent>
          </Card>

          {/* Saved Influencers Card */}
          <Card
            className="h-full transition-all duration-300 hover:-translate-y-1"
            style={{
              background: themeMode === 'dark'
                ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
              borderColor: themeMode === 'dark'
                ? 'rgba(91, 141, 239, 0.15)'
                : 'rgba(0, 98, 255, 0.08)',
              boxShadow: themeMode === 'dark'
                ? '0 4px 6px rgba(0, 0, 0, 0.3)'
                : '0 2px 4px rgba(0, 0, 0, 0.1)',
            }}
          >
            <CardContent className="p-8 text-center">
              <Avatar
                className="w-16 h-16 mx-auto mb-4"
                style={{
                  background: themeMode === 'dark'
                    ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                    : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                }}
              >
                <AvatarFallback className="bg-transparent">
                  <UserPlus className="w-6 h-6 text-white" />
                </AvatarFallback>
              </Avatar>
              <h3 className="text-lg font-semibold mb-1">Saved Influencers</h3>
              <p className="text-4xl font-bold mb-2 text-green-500">0</p>
              <p className="text-sm text-muted-foreground">
                Build your influencer list
              </p>
            </CardContent>
          </Card>

          {/* Total Reach Card */}
          <Card
            className="h-full transition-all duration-300 hover:-translate-y-1"
            style={{
              background: themeMode === 'dark'
                ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
              borderColor: themeMode === 'dark'
                ? 'rgba(91, 141, 239, 0.15)'
                : 'rgba(0, 98, 255, 0.08)',
              boxShadow: themeMode === 'dark'
                ? '0 4px 6px rgba(0, 0, 0, 0.3)'
                : '0 2px 4px rgba(0, 0, 0, 0.1)',
            }}
          >
            <CardContent className="p-8 text-center">
              <Avatar
                className="w-16 h-16 mx-auto mb-4"
                style={{
                  background: themeMode === 'dark'
                    ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                    : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                }}
              >
                <AvatarFallback className="bg-transparent">
                  <TrendingUp className="w-6 h-6 text-white" />
                </AvatarFallback>
              </Avatar>
              <h3 className="text-lg font-semibold mb-1">Total Reach</h3>
              <p className="text-4xl font-bold mb-2 text-purple-500">0</p>
              <p className="text-sm text-muted-foreground">
                Potential audience reach
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions and Activity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
          {/* Quick Actions */}
          <Card
            className="h-full transition-all duration-300 hover:-translate-y-1"
            style={{
              background: themeMode === 'dark'
                ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
              borderColor: themeMode === 'dark'
                ? 'rgba(91, 141, 239, 0.15)'
                : 'rgba(0, 98, 255, 0.08)',
              boxShadow: themeMode === 'dark'
                ? '0 4px 6px rgba(0, 0, 0, 0.3)'
                : '0 2px 4px rgba(0, 0, 0, 0.1)',
            }}
          >
            <CardContent className="p-8">
              <h2 className="text-2xl font-semibold mb-6">Quick Actions</h2>
              <div className="flex flex-col gap-4">
                <Button
                  size="lg"
                  className="justify-start text-left py-6 px-6 rounded-lg transition-all hover:-translate-y-0.5"
                  style={{
                    background: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                  }}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3">
                      <Search className="w-5 h-5" />
                      <div>
                        <div className="font-semibold text-white">
                          Find Influencers
                        </div>
                        <div className="text-sm opacity-90 text-white">
                          Discover perfect matches for your brand
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  className="justify-start text-left py-6 px-6 rounded-lg transition-all hover:-translate-y-0.5"
                  style={{
                    borderColor: themeMode === 'dark'
                      ? '#5B8DEF'
                      : '#0062FF',
                    color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                  }}
                >
                  <div className="flex items-center gap-3 w-full">
                    <Edit className="w-5 h-5" />
                    <div>
                      <div className="font-semibold">Create Campaign</div>
                      <div className="text-sm opacity-80">
                        Set up a new influencer campaign
                      </div>
                    </div>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  className="justify-start text-left py-6 px-6 rounded-lg transition-all hover:-translate-y-0.5"
                  style={{
                    borderColor: themeMode === 'dark'
                      ? '#5B8DEF'
                      : '#0062FF',
                    color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                  }}
                >
                  <div className="flex items-center gap-3 w-full">
                    <BarChart3 className="w-5 h-5" />
                    <div>
                      <div className="font-semibold">View Analytics</div>
                      <div className="text-sm opacity-80">
                        Track campaign performance
                      </div>
                    </div>
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card
            className="h-full transition-all duration-300 hover:-translate-y-1"
            style={{
              background: themeMode === 'dark'
                ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
              borderColor: themeMode === 'dark'
                ? 'rgba(91, 141, 239, 0.15)'
                : 'rgba(0, 98, 255, 0.08)',
              boxShadow: themeMode === 'dark'
                ? '0 4px 6px rgba(0, 0, 0, 0.3)'
                : '0 2px 4px rgba(0, 0, 0, 0.1)',
            }}
          >
            <CardContent className="p-8">
              <h2 className="text-2xl font-semibold mb-6">Recent Activity</h2>
              <div
                className="p-6 rounded-lg border"
                style={{
                  background: themeMode === 'dark'
                    ? 'rgba(255, 255, 255, 0.05)'
                    : 'rgba(0, 98, 255, 0.05)',
                  borderColor: themeMode === 'dark'
                    ? 'rgba(91, 141, 239, 0.1)'
                    : 'rgba(0, 98, 255, 0.1)',
                }}
              >
                <div className="flex items-center gap-4">
                  <Avatar
                    className="w-12 h-12"
                    style={{
                      background: themeMode === 'dark'
                        ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                        : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                    }}
                  >
                    <AvatarFallback className="bg-transparent">
                      <CheckCircle className="w-6 h-6 text-white" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-base font-semibold">
                      Welcome to InfluesCO!
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Your account has been created successfully
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Getting Started Section */}
        <Card
          className="transition-all duration-300 hover:-translate-y-1"
          style={{
            background: themeMode === 'dark'
              ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
            borderColor: themeMode === 'dark'
              ? 'rgba(91, 141, 239, 0.15)'
              : 'rgba(0, 98, 255, 0.08)',
            boxShadow: themeMode === 'dark'
              ? '0 4px 6px rgba(0, 0, 0, 0.3)'
              : '0 2px 4px rgba(0, 0, 0, 0.1)',
          }}
        >
          <CardContent className="p-8">
            <h2 className="text-2xl font-semibold mb-8 text-center">
              Getting Started
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Step 1 */}
              <div
                className="p-8 text-center rounded-xl border h-full flex flex-col items-center transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: themeMode === 'dark'
                    ? 'rgba(91, 141, 239, 0.1)'
                    : 'rgba(0, 98, 255, 0.05)',
                  borderColor: themeMode === 'dark'
                    ? 'rgba(91, 141, 239, 0.2)'
                    : 'rgba(0, 98, 255, 0.1)',
                  boxShadow: themeMode === 'dark'
                    ? '0 0 20px rgba(91, 141, 239, 0.1)'
                    : '0 0 20px rgba(0, 98, 255, 0.05)',
                }}
              >
                <Avatar
                  className="w-16 h-16 mb-4"
                  style={{
                    background: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                  }}
                >
                  <AvatarFallback className="bg-transparent">
                    <span className="text-2xl font-bold text-white">1</span>
                  </AvatarFallback>
                </Avatar>
                <h3 className="text-lg font-semibold mb-2">
                  Define Your Campaign
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Set your campaign goals, target audience, and budget
                </p>
              </div>

              {/* Step 2 */}
              <div
                className="p-8 text-center rounded-xl border h-full flex flex-col items-center transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: themeMode === 'dark'
                    ? 'rgba(76, 175, 80, 0.1)'
                    : 'rgba(76, 175, 80, 0.05)',
                  borderColor: themeMode === 'dark'
                    ? 'rgba(76, 175, 80, 0.2)'
                    : 'rgba(76, 175, 80, 0.1)',
                  boxShadow: themeMode === 'dark'
                    ? '0 0 20px rgba(76, 175, 80, 0.1)'
                    : '0 0 20px rgba(76, 175, 80, 0.05)',
                }}
              >
                <Avatar
                  className="w-16 h-16 mb-4"
                  style={{
                    background: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)'
                      : 'linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)',
                  }}
                >
                  <AvatarFallback className="bg-transparent">
                    <span className="text-2xl font-bold text-white">2</span>
                  </AvatarFallback>
                </Avatar>
                <h3 className="text-lg font-semibold mb-2">Find Influencers</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Use our AI-powered matching to find perfect creators
                </p>
              </div>

              {/* Step 3 */}
              <div
                className="p-8 text-center rounded-xl border h-full flex flex-col items-center transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: themeMode === 'dark'
                    ? 'rgba(156, 39, 176, 0.1)'
                    : 'rgba(156, 39, 176, 0.05)',
                  borderColor: themeMode === 'dark'
                    ? 'rgba(156, 39, 176, 0.2)'
                    : 'rgba(156, 39, 176, 0.1)',
                  boxShadow: themeMode === 'dark'
                    ? '0 0 20px rgba(156, 39, 176, 0.1)'
                    : '0 0 20px rgba(156, 39, 176, 0.05)',
                }}
              >
                <Avatar
                  className="w-16 h-16 mb-4"
                  style={{
                    background: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #9C27B0 0%, #BA68C8 100%)'
                      : 'linear-gradient(135deg, #9C27B0 0%, #BA68C8 100%)',
                  }}
                >
                  <AvatarFallback className="bg-transparent">
                    <span className="text-2xl font-bold text-white">3</span>
                  </AvatarFallback>
                </Avatar>
                <h3 className="text-lg font-semibold mb-2">Launch & Track</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Launch campaigns and track performance in real-time
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
