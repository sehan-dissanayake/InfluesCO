import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Megaphone,
  UserPlus,
  TrendingUp,
  Search,
  Edit,
  BarChart3,
  CheckCircle,
  ArrowRight,
  Heart,
  Eye,
  RefreshCw,
  Calendar,
  Users,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useDashboardStats } from '../hooks/useDashboardStats';

export const BrandDashboard: React.FC = () => {
  const { user } = useAuth();
  const { theme: themeMode } = useThemeContext();
  const navigate = useNavigate();
  const { stats, loading, error } = useDashboardStats();

  const formatNumber = (num: number | undefined | null): string => {
    if (num === undefined || num === null || isNaN(num)) {
      return '0';
    }
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const getActivityIcon = (iconName: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      search: <Search className="w-5 h-5" />,
      heart: <Heart className="w-5 h-5" />,
      'heart-off': <Heart className="w-5 h-5" />,
      eye: <Eye className="w-5 h-5" />,
      megaphone: <Megaphone className="w-5 h-5" />,
      refresh: <RefreshCw className="w-5 h-5" />,
      'credit-card': <BarChart3 className="w-5 h-5" />,
      user: <UserPlus className="w-5 h-5" />,
      'log-in': <ArrowRight className="w-5 h-5" />,
      'log-out': <ArrowRight className="w-5 h-5" />,
    };
    return iconMap[iconName] || <CheckCircle className="w-5 h-5" />;
  };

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
                      <h3 className="text-lg font-semibold mb-1">Active Searches</h3>
                      <p
                        className="text-4xl font-bold mb-2"
                        style={{
                          color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                        }}
                      >
                        {loading ? '...' : stats?.active_campaigns || 0}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {stats?.active_campaigns === 0 ? 'No searches yet' : 'Searches from last 30 days'}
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
              <p className="text-4xl font-bold mb-2 text-green-500">
                {loading ? '...' : stats?.saved_influencers || 0}
              </p>
              <p className="text-sm text-muted-foreground">
                {stats?.saved_influencers === 0 ? 'Build your influencer list' : 'Influencers saved'}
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
              <p className="text-4xl font-bold mb-2 text-purple-500">
                {loading ? '...' : formatNumber(stats?.total_reach || 0)}
              </p>
              <p className="text-sm text-muted-foreground">
                {stats?.total_reach === 0 ? 'Potential audience reach' : 'Total subscribers'}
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
                  onClick={() => navigate('/brand/search-influencer')}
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
                  onClick={() => navigate('/brand/search-influencer')}
                >
                  <div className="flex items-center gap-3 w-full">
                    <Edit className="w-5 h-5" />
                    <div>
                      <div className="font-semibold">New Search</div>
                      <div className="text-sm opacity-80">
                        Start a new influencer discovery search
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
                  onClick={() => navigate('/brand/analyze-channel')}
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
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : error ? (
                <div className="p-6 rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
                  <p className="text-red-600 dark:text-red-400">Failed to load activities</p>
                </div>
              ) : stats?.recent_activities && stats.recent_activities.length > 0 ? (
                <div className="space-y-4">
                  {(stats.recent_activities || []).slice(0, 5).map((activity, index) => (
                    <div key={activity.id} className="flex items-start gap-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                      <Avatar
                        className="w-10 h-10 flex-shrink-0"
                        style={{
                          background: themeMode === 'dark'
                            ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                            : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                        }}
                      >
                        <AvatarFallback className="bg-transparent">
                          {getActivityIcon(activity.icon)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold mb-1">{activity.title}</h3>
                        <p className="text-sm text-muted-foreground mb-1">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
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
              )}
            </CardContent>
          </Card>
        </div>

        {/* My Searches Section */}
        {stats?.searches && stats.searches.length > 0 && (
          <Card
            className="mb-6 transition-all duration-300 hover:-translate-y-1"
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
            <CardHeader>
              <CardTitle className="text-2xl font-semibold">My Searches</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(stats.searches || []).map((search) => (
                  <div
                    key={search.id}
                    className="p-4 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => navigate('/brand/search-influencer')}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-sm truncate">{search.name}</h3>
                      <Badge variant="outline" className="text-xs">
                        {search.strategy}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {search.description}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span>{search.results_count} results</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(search.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-muted-foreground">
                      Reach: {formatNumber(search.total_reach)} subscribers
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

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
