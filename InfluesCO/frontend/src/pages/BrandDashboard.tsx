import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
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
  Activity,
  Zap,
  Target,
  Brain,
  Clock,
  Filter,
  Download,
  Settings,
  Bell,
  Plus,
  MoreHorizontal,
  ArrowUpRight,
  ArrowDownRight,
  TrendingDown,
  PieChart,
  LineChart,
  BarChart,
  Sparkles,
  Star,
  Award,
  DollarSign,
  Globe,
  MessageCircle,
  Share2,
  Bookmark,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useDashboardStats } from '../hooks/useDashboardStats';
import { 
  MetricCard, 
  AnalyticsChart, 
  ActivityFeed, 
  QuickActions 
} from '@/components/dashboard/AdvancedComponents';

export const BrandDashboard: React.FC = () => {
  const { user } = useAuth();
  const { theme: themeMode } = useThemeContext();
  const navigate = useNavigate();
  const { stats, loading, error } = useDashboardStats();
  const [selectedTimeRange, setSelectedTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [refreshing, setRefreshing] = useState(false);
  const [expandedSearches, setExpandedSearches] = useState(false);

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

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  // Mock data for advanced components
  const metricsData = [
    {
      title: 'Active Searches',
      value: stats?.active_campaigns || 0,
      change: 12.5,
      changeType: 'positive' as const,
      icon: <Search className="w-5 h-5" />,
      trend: [
        { date: '2024-01-01', value: 45 },
        { date: '2024-01-02', value: 52 },
        { date: '2024-01-03', value: 48 },
        { date: '2024-01-04', value: 61 },
        { date: '2024-01-05', value: 58 },
        { date: '2024-01-06', value: 67 },
        { date: '2024-01-07', value: 72 },
      ],
      description: 'Searches from last 30 days'
    },
    {
      title: 'Saved Influencers',
      value: stats?.saved_influencers || 0,
      change: 8.2,
      changeType: 'positive' as const,
      icon: <UserPlus className="w-5 h-5" />,
      trend: [
        { date: '2024-01-01', value: 23 },
        { date: '2024-01-02', value: 28 },
        { date: '2024-01-03', value: 31 },
        { date: '2024-01-04', value: 29 },
        { date: '2024-01-05', value: 35 },
        { date: '2024-01-06', value: 38 },
        { date: '2024-01-07', value: 42 },
      ],
      description: 'Influencers saved to your list'
    },
    {
      title: 'Total Reach',
      value: formatNumber(stats?.total_reach || 0),
      change: 15.3,
      changeType: 'positive' as const,
      icon: <TrendingUp className="w-5 h-5" />,
      trend: [
        { date: '2024-01-01', value: 125000 },
        { date: '2024-01-02', value: 132000 },
        { date: '2024-01-03', value: 128000 },
        { date: '2024-01-04', value: 145000 },
        { date: '2024-01-05', value: 152000 },
        { date: '2024-01-06', value: 168000 },
        { date: '2024-01-07', value: 175000 },
      ],
      description: 'Total subscribers across saved influencers'
    }
  ];

  const analyticsData = [
    { date: 'Jan', searches: 45, saves: 23, views: 156, reach: 125000 },
    { date: 'Feb', searches: 52, saves: 28, views: 189, reach: 132000 },
    { date: 'Mar', searches: 48, saves: 31, views: 167, reach: 128000 },
    { date: 'Apr', searches: 61, saves: 29, views: 203, reach: 145000 },
    { date: 'May', searches: 58, saves: 35, views: 198, reach: 152000 },
    { date: 'Jun', searches: 67, saves: 38, views: 234, reach: 168000 },
    { date: 'Jul', searches: 72, saves: 42, views: 267, reach: 175000 },
  ];

  const activityData = [
    {
      id: '1',
      type: 'search' as const,
      title: 'New influencer search completed',
      description: 'Found 15 matching creators for "Tech Reviews" campaign',
      timestamp: '2 minutes ago',
    },
    {
      id: '2',
      type: 'save' as const,
      title: 'Influencer saved to favorites',
      description: 'Added "TechGuru SL" to your saved influencers list',
      timestamp: '15 minutes ago',
    },
    {
      id: '3',
      type: 'analyze' as const,
      title: 'Channel analysis completed',
      description: 'Deep dive analysis for "FoodieLanka" channel finished',
      timestamp: '1 hour ago',
    },
    {
      id: '4',
      type: 'view' as const,
      title: 'Campaign performance viewed',
      description: 'Reviewed analytics for "Fashion Forward" campaign',
      timestamp: '2 hours ago',
    },
  ];

  const quickActionsData = [
    {
      id: '1',
      title: 'Find Influencers',
      description: 'Discover perfect matches for your brand',
      icon: <Search className="w-5 h-5" />,
      href: '/brand/search-influencer',
      variant: 'primary' as const,
    },
    {
      id: '2',
      title: 'Analyze Channel',
      description: 'Deep dive into creator performance',
      icon: <BarChart3 className="w-5 h-5" />,
      href: '/brand/analyze-channel',
      variant: 'secondary' as const,
    },
    {
      id: '3',
      title: 'View Saved',
      description: 'Browse your saved influencers',
      icon: <Bookmark className="w-5 h-5" />,
      href: '/brand/saved-influencers',
      variant: 'secondary' as const,
    },
  ];

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Sophisticated Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background/98 to-background/95" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.03),transparent_50%)]" />
      
      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-r from-emerald-500/5 to-cyan-500/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        {/* Premium Header Section */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <motion.h1 
                className="text-4xl md:text-5xl font-black mb-2 tracking-tight"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <span className="block text-foreground">Brand Dashboard</span>
                <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600">
                  Analytics Hub
                </span>
              </motion.h1>
              <motion.p 
                className="text-xl text-muted-foreground max-w-2xl leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
              >
                Welcome back,{' '}
                <span className="font-bold text-primary">
                  {user?.full_name}
                </span>
                ! Monitor your influencer campaigns with AI-powered insights.
              </motion.p>
            </div>
            
            {/* Header Actions */}
            <motion.div 
              className="flex items-center gap-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={refreshing}
                className="gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2"
                onClick={() => navigate('/brand/profile')}
              >
                <Users className="w-4 h-4" />
                Profile
              </Button>
            </motion.div>
        </div>

          {/* Time Range Selector */}
          <motion.div 
            className="flex items-center gap-2 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <span className="text-sm font-medium text-muted-foreground">Time Range:</span>
            <div className="flex gap-1">
              {(['7d', '30d', '90d', '1y'] as const).map((range) => (
                <Button
                  key={range}
                  variant={selectedTimeRange === range ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTimeRange(range)}
                  className="text-xs"
                >
                  {range}
                </Button>
              ))}
                      </div>
          </motion.div>
        </motion.div>

        {/* Advanced Metrics Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          {metricsData.map((metric, index) => (
            <MetricCard
              key={metric.title}
              {...metric}
              loading={loading}
            />
          ))}
        </motion.div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Analytics Chart - Takes 2 columns */}
          <motion.div 
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            <AnalyticsChart
              title="Campaign Performance Analytics"
              data={analyticsData}
              type="area"
              config={{
                searches: { label: 'Searches', color: '#3b82f6' },
                saves: { label: 'Saves', color: '#10b981' },
                views: { label: 'Views', color: '#8b5cf6' },
                reach: { label: 'Reach', color: '#f59e0b' },
              }}
              height={400}
              loading={loading}
            />
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            className="flex flex-col"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            <QuickActions actions={quickActionsData} />
          </motion.div>
        </div>

        {/* Activity Feed - Full Width */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
        >
          <ActivityFeed activities={activityData} loading={loading} />
        </motion.div>

        {/* My Searches Section */}
        {stats?.searches && stats.searches.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.1 }}
          >
            <Card className="overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-semibold flex items-center gap-2">
                    <Search className="w-5 h-5" />
                    My Recent Searches
                  </CardTitle>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Plus className="w-4 h-4" />
                    New Search
                  </Button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                  {(expandedSearches ? stats.searches : stats.searches.slice(0, 3)).map((search, index) => (
                    <motion.div
                    key={search.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      whileHover={{ x: 4 }}
                      className="flex items-center justify-between p-4 rounded-lg border hover:shadow-md transition-all duration-200 cursor-pointer group"
                    onClick={() => navigate('/brand/search-influencer')}
                  >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="p-2 rounded-lg bg-primary/10 text-primary">
                          <Search className="w-4 h-4" />
                    </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">
                            {search.name}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                      {search.description}
                    </p>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span>{search.results_count} results</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(search.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </motion.div>
                  ))}
                    </div>
                
                {stats.searches.length > 3 && (
                  <div className="mt-4 pt-4 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setExpandedSearches(!expandedSearches)}
                      className="w-full"
                    >
                      {expandedSearches ? 'Show Less' : `Show All ${stats.searches.length} Searches`}
                    </Button>
                  </div>
                )}
            </CardContent>
          </Card>
          </motion.div>
        )}

        {/* Getting Started Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2 }}
        >
          <Card className="overflow-hidden">
          <CardContent className="p-8">
              <div className="text-center mb-8">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 1.3 }}
                >
                  <Badge 
                    variant="outline" 
                    className="px-6 py-2 text-sm font-medium border-primary/20 bg-primary/5 mb-6"
                  >
                    <Sparkles className="w-4 h-4 mr-2 text-primary" />
                    Getting Started Guide
                  </Badge>
                </motion.div>
                
                <motion.h2 
                  className="text-3xl md:text-4xl font-black mb-4 tracking-tight"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 1.4 }}
                >
                  <span className="block text-foreground">Master Your</span>
                  <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600">
                    Influencer Marketing
                  </span>
                </motion.h2>
                
                <motion.p 
                  className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 1.5 }}
                >
                  Follow these steps to maximize your campaign success with AI-powered insights and data-driven decisions.
                </motion.p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    step: 1,
                    title: 'Define Your Campaign',
                    description: 'Set your campaign goals, target audience, and budget parameters',
                    icon: <Target className="w-6 h-6" />,
                    color: 'from-blue-500 to-cyan-500',
                    bgColor: 'from-blue-500/10 to-cyan-500/10',
                    borderColor: 'border-blue-500/20',
                  },
                  {
                    step: 2,
                    title: 'Find Perfect Influencers',
                    description: 'Use our AI-powered matching to discover ideal creators',
                    icon: <Brain className="w-6 h-6" />,
                    color: 'from-purple-500 to-pink-500',
                    bgColor: 'from-purple-500/10 to-pink-500/10',
                    borderColor: 'border-purple-500/20',
                  },
                  {
                    step: 3,
                    title: 'Launch & Track',
                    description: 'Execute campaigns and monitor performance in real-time',
                    icon: <TrendingUp className="w-6 h-6" />,
                    color: 'from-emerald-500 to-teal-500',
                    bgColor: 'from-emerald-500/10 to-teal-500/10',
                    borderColor: 'border-emerald-500/20',
                  },
                ].map((item, index) => (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 1.6 + index * 0.1 }}
                    whileHover={{ y: -4, scale: 1.02 }}
                    className={`p-8 text-center rounded-2xl border ${item.borderColor} bg-gradient-to-br ${item.bgColor} h-full flex flex-col items-center transition-all duration-300 hover:shadow-lg`}
                  >
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-6 text-white shadow-lg`}>
                      {item.icon}
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                      {item.description}
                    </p>
                  </motion.div>
                ))}
            </div>
          </CardContent>
        </Card>
        </motion.div>
      </div>
    </div>
  );
};
