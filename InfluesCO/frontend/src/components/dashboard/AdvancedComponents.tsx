import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Users,
  Eye,
  Heart,
  MessageCircle,
  Calendar,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Zap,
  Target,
  BarChart3,
  PieChart,
  LineChart,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, AreaChart, Area, BarChart, Bar, PieChart as RechartsPieChart, Cell, ResponsiveContainer } from 'recharts';

// Advanced Metric Card Component
interface MetricCardProps {
  title: string;
  value: string | number;
  change: number;
  changeType: 'positive' | 'negative' | 'neutral';
  icon: React.ReactNode;
  trend?: Array<{ date: string; value: number }>;
  format?: (value: number) => string;
  description?: string;
  loading?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  changeType,
  icon,
  trend,
  format = (val) => val.toLocaleString(),
  description,
  loading = false,
}) => {
  const getChangeIcon = () => {
    switch (changeType) {
      case 'positive':
        return <ArrowUpRight className="w-3 h-3" />;
      case 'negative':
        return <ArrowDownRight className="w-3 h-3" />;
      default:
        return null;
    }
  };

  const getChangeColor = () => {
    switch (changeType) {
      case 'positive':
        return 'text-green-600 bg-green-50 dark:bg-green-950 dark:text-green-400';
      case 'negative':
        return 'text-red-600 bg-red-50 dark:bg-red-950 dark:text-red-400';
      default:
        return 'text-gray-600 bg-gray-50 dark:bg-gray-950 dark:text-gray-400';
    }
  };

  if (loading) {
    return (
      <Card className="relative overflow-hidden">
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="flex items-center justify-between mb-4">
              <div className="h-4 w-24 bg-muted rounded"></div>
              <div className="h-8 w-8 bg-muted rounded"></div>
            </div>
            <div className="h-8 w-32 bg-muted rounded mb-2"></div>
            <div className="h-4 w-16 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -2 }}
    >
      <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-muted/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        <CardContent className="p-6 relative z-10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              {icon}
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="text-3xl font-bold tracking-tight">
              {typeof value === 'number' ? format(value) : value}
            </div>
            
            <div className="flex items-center gap-2">
              <Badge 
                variant="outline" 
                className={`text-xs ${getChangeColor()}`}
              >
                {getChangeIcon()}
                {Math.abs(change)}%
              </Badge>
              <span className="text-xs text-muted-foreground">
                vs last period
              </span>
            </div>
            
            {description && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
          </div>

          {/* Mini trend chart */}
          {trend && trend.length > 0 && (
            <div className="mt-4 h-16">
              <ChartContainer
                config={{
                  value: {
                    label: title,
                    color: changeType === 'positive' ? '#10b981' : changeType === 'negative' ? '#ef4444' : '#6b7280',
                  },
                }}
                className="h-full"
              >
                <AreaChart data={trend}>
                  <defs>
                    <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="currentColor" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="currentColor"
                    fill="url(#gradient)"
                    strokeWidth={2}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                </AreaChart>
              </ChartContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

// Advanced Analytics Chart Component
interface AnalyticsChartProps {
  title: string;
  data: Array<Record<string, any>>;
  type: 'line' | 'area' | 'bar' | 'pie';
  config: Record<string, { label: string; color: string }>;
  height?: number;
  showLegend?: boolean;
  loading?: boolean;
}

export const AnalyticsChart: React.FC<AnalyticsChartProps> = ({
  title,
  data,
  type,
  config,
  height = 300,
  showLegend = true,
  loading = false,
}) => {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="h-[300px] bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const renderChart = () => {
    const chartConfig = Object.fromEntries(
      Object.entries(config).map(([key, value]) => [
        key,
        { label: value.label, color: value.color }
      ])
    );

    switch (type) {
      case 'line':
        return (
          <ChartContainer config={chartConfig} className="h-full">
            <RechartsLineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              {Object.keys(config).map((key, index) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={config[key].color}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </RechartsLineChart>
          </ChartContainer>
        );

      case 'area':
        return (
          <ChartContainer config={chartConfig} className="h-full">
            <AreaChart data={data}>
              <defs>
                {Object.keys(config).map((key, index) => (
                  <linearGradient key={key} id={`gradient-${key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={config[key].color} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={config[key].color} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              {Object.keys(config).map((key) => (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={config[key].color}
                  fill={`url(#gradient-${key})`}
                  strokeWidth={2}
                />
              ))}
            </AreaChart>
          </ChartContainer>
        );

      case 'bar':
        return (
          <ChartContainer config={chartConfig} className="h-full">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="name" 
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              {Object.keys(config).map((key) => (
                <Bar
                  key={key}
                  dataKey={key}
                  fill={config[key].color}
                  radius={[4, 4, 0, 0]}
                />
              ))}
            </BarChart>
          </ChartContainer>
        );

      case 'pie':
        const COLORS = Object.values(config).map(c => c.color);
        return (
          <ChartContainer config={chartConfig} className="h-full">
            <RechartsPieChart>
              <ChartTooltip content={<ChartTooltipContent />} />
              <RechartsPieChart
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </RechartsPieChart>
            </RechartsPieChart>
          </ChartContainer>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">{title}</CardTitle>
            <div className="flex items-center gap-2">
              {type === 'line' && <LineChart className="w-4 h-4 text-muted-foreground" />}
              {type === 'area' && <BarChart3 className="w-4 h-4 text-muted-foreground" />}
              {type === 'bar' && <BarChart3 className="w-4 h-4 text-muted-foreground" />}
              {type === 'pie' && <PieChart className="w-4 h-4 text-muted-foreground" />}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div style={{ height: `${height}px` }}>
            {renderChart()}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// Activity Feed Component
interface ActivityItem {
  id: string;
  type: 'search' | 'save' | 'view' | 'analyze';
  title: string;
  description: string;
  timestamp: string;
  user?: {
    name: string;
    avatar?: string;
  };
}

interface ActivityFeedProps {
  activities: ActivityItem[];
  loading?: boolean;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  activities,
  loading = false,
}) => {
  const [expanded, setExpanded] = useState(false);
  
  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'search':
        return <Target className="w-4 h-4" />;
      case 'save':
        return <Heart className="w-4 h-4" />;
      case 'view':
        return <Eye className="w-4 h-4" />;
      case 'analyze':
        return <BarChart3 className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getActivityColor = (type: ActivityItem['type']) => {
    switch (type) {
      case 'search':
        return 'text-blue-600 bg-blue-50 dark:bg-blue-950 dark:text-blue-400';
      case 'save':
        return 'text-red-600 bg-red-50 dark:bg-red-950 dark:text-red-400';
      case 'view':
        return 'text-green-600 bg-green-50 dark:bg-green-950 dark:text-green-400';
      case 'analyze':
        return 'text-purple-600 bg-purple-50 dark:bg-purple-950 dark:text-purple-400';
      default:
        return 'text-gray-600 bg-gray-50 dark:bg-gray-950 dark:text-gray-400';
    }
  };

  const displayedActivities = expanded ? activities : activities.slice(0, 3);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-muted rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 bg-muted rounded"></div>
                    <div className="h-3 w-1/2 bg-muted rounded"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displayedActivities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className={`p-2 rounded-lg ${getActivityColor(activity.type)}`}>
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium">{activity.title}</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  {activity.description}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Clock className="w-3 h-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {activity.timestamp}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {activities.length > 3 && (
          <div className="mt-4 pt-4 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExpanded(!expanded)}
              className="w-full"
            >
              {expanded ? 'Show Less' : `Show All ${activities.length} Activities`}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Quick Actions Component
interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  href: string;
  variant?: 'primary' | 'secondary';
}

interface QuickActionsProps {
  actions: QuickAction[];
}

export const QuickActions: React.FC<QuickActionsProps> = ({ actions }) => {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="w-5 h-5" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <div className="grid gap-3 flex-1">
          {actions.map((action, index) => (
            <motion.a
              key={action.id}
              href={action.href}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`flex items-center gap-3 p-4 rounded-lg border transition-all duration-200 hover:shadow-md ${
                action.variant === 'primary'
                  ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                  : 'bg-card hover:bg-muted/50'
              }`}
            >
              <div className={`p-2 rounded-lg ${
                action.variant === 'primary'
                  ? 'bg-primary-foreground/20'
                  : 'bg-primary/10 text-primary'
              }`}>
                {action.icon}
              </div>
              <div className="flex-1">
                <h4 className="font-medium">{action.title}</h4>
                <p className={`text-sm ${
                  action.variant === 'primary'
                    ? 'text-primary-foreground/80'
                    : 'text-muted-foreground'
                }`}>
                  {action.description}
                </p>
              </div>
              <ArrowUpRight className={`w-4 h-4 ${
                action.variant === 'primary'
                  ? 'text-primary-foreground'
                  : 'text-muted-foreground'
              }`} />
            </motion.a>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
