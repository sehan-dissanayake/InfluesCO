import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Video,
  BarChart3,
  Settings,
  CheckCircle,
  TrendingUp,
  Database,
  Shield,
  Server,
  ArrowRight,
  UserCheck,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import * as adminService from '../services/adminService';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  color: 'primary' | 'success' | 'warning' | 'error' | 'info';
  onClick?: () => void;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, subtitle, icon, color, onClick }) => {
  const colorClasses = {
    primary: 'text-blue-600',
    success: 'text-green-600',
    warning: 'text-orange-600',
    error: 'text-red-600',
    info: 'text-cyan-600',
  };

  return (
    <Card
      className={`h-full rounded-3xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-base text-gray-600 dark:text-gray-400 mb-2">
              {title}
            </p>
            <h3 className={`text-4xl font-bold mb-2 ${colorClasses[color]}`}>
              {value}
            </h3>
          </div>
          <div className={colorClasses[color]}>
            {icon}
          </div>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {subtitle}
        </p>
      </CardContent>
    </Card>
  );
};

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { theme: themeMode } = useThemeContext();
  const navigate = useNavigate();
  
  const [stats, setStats] = useState<adminService.AdminStats | null>(null);
  const [accuracy, setAccuracy] = useState<adminService.AccuracyMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch both stats and accuracy data in parallel
      const [statsData, accuracyData] = await Promise.all([
        adminService.getAdminStats(),
        adminService.getAccuracyMetrics(),
      ]);
      setStats(statsData);
      setAccuracy(accuracyData);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background gradient */}
      <div 
        className="absolute top-[10%] right-[5%] w-[40%] h-[60%] pointer-events-none z-0"
        style={{
          background: themeMode === 'dark'
            ? 'radial-gradient(circle, rgba(91, 141, 239, 0.08) 0%, rgba(91, 141, 239, 0) 70%)'
            : 'radial-gradient(circle, rgba(0, 98, 255, 0.04) 0%, rgba(0, 98, 255, 0) 70%)',
        }}
      />

      <div className="container max-w-7xl mx-auto px-4 py-16 relative z-10">
        {/* Header Section */}
        <div className="mb-12 animate-fadeIn">
          <h1 
            className="text-5xl font-bold mb-4"
            style={{
              background: themeMode === 'dark'
                ? 'linear-gradient(45deg, #ffffff 30%, #e3f2fd 90%)'
                : 'linear-gradient(45deg, #1976d2 30%, #0d47a1 90%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Admin Dashboard
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">
            Welcome back, {user?.full_name}! Here's what's happening with your platform.
          </p>
          
          <Alert className="max-w-[600px] bg-green-50 border-green-200">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <AlertDescription className="text-green-800">
                All systems are operational. Platform is running smoothly.
              </AlertDescription>
            </div>
          </Alert>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert className="mb-6 bg-red-50 border-red-200">
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
          </div>
        ) : stats ? (
          <>
            {/* Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <MetricCard
                title="Total Users"
                value={stats.total_users}
                subtitle="Registered user accounts"
                icon={<Users className="w-10 h-10" />}
                color="primary"
                onClick={() => navigate('/admin/users')}
              />
              <MetricCard
                title="Brand Accounts"
                value={stats.total_brands}
                subtitle="Active brand accounts"
                icon={<UserCheck className="w-10 h-10" />}
                color="success"
                onClick={() => navigate('/admin/users')}
              />
              <MetricCard
                title="YouTube Channels"
                value={formatNumber(stats.total_channels)}
                subtitle="Creators in database"
                icon={<Video className="w-10 h-10" />}
                color="info"
                onClick={() => navigate('/admin/channels')}
              />
              <MetricCard
                title="Admins"
                value={stats.total_admins}
                subtitle="Administrator accounts"
                icon={<Shield className="w-10 h-10" />}
                color="warning"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Quick Actions */}
              <div className="lg:col-span-4">
                <Card className="rounded-3xl border">
                  <CardContent className="p-8">
                    <h2 className="text-2xl font-semibold mb-6">
                      Quick Actions
                    </h2>
                    <div className="space-y-3">
                      <Button
                        variant="outline"
                        className="w-full justify-start h-auto p-4 rounded-xl"
                        onClick={() => navigate('/admin/users')}
                      >
                        <Users className="w-5 h-5 mr-3 flex-shrink-0" />
                        <div className="text-left flex-1">
                          <p className="font-semibold text-base">
                            Manage Users
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 font-normal">
                            View and manage user accounts
                          </p>
                        </div>
                        <ArrowRight className="w-5 h-5 ml-2 flex-shrink-0" />
                      </Button>
                      
                      <Button
                        variant="outline"
                        className="w-full justify-start h-auto p-4 rounded-xl"
                        onClick={() => navigate('/admin/channels')}
                      >
                        <Video className="w-5 h-5 mr-3 flex-shrink-0" />
                        <div className="text-left flex-1">
                          <p className="font-semibold text-base">
                            Manage Channels
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 font-normal">
                            View and manage YouTube channels
                          </p>
                        </div>
                        <ArrowRight className="w-5 h-5 ml-2 flex-shrink-0" />
                      </Button>
                      
                      <Button
                        variant="outline"
                        className="w-full justify-start h-auto p-4 rounded-xl"
                        onClick={() => navigate('/admin/workflow-history')}
                      >
                        <RefreshCw className="w-5 h-5 mr-3 flex-shrink-0" />
                        <div className="text-left flex-1">
                          <p className="font-semibold text-base">
                            Workflow History
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 font-normal">
                            Monitor automated workflows
                          </p>
                        </div>
                        <ArrowRight className="w-5 h-5 ml-2 flex-shrink-0" />
                      </Button>
                      
                      <Button
                        variant="outline"
                        className="w-full justify-start h-auto p-4 rounded-xl"
                        disabled
                      >
                        <Settings className="w-5 h-5 mr-3 flex-shrink-0" />
                        <div className="text-left flex-1">
                          <p className="font-semibold text-base">
                            System Settings
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 font-normal">
                            Configure platform settings
                          </p>
                        </div>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Statistics Overview */}
              <div className="lg:col-span-8">
                <Card className="rounded-3xl border">
                  <CardContent className="p-8">
                    <h2 className="text-2xl font-semibold mb-6">
                      Platform Statistics
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Clustering Models */}
                      <div 
                        className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-2xl cursor-pointer transition-all hover:shadow-lg hover:scale-[1.02]"
                        onClick={() => navigate('/admin/clustering-models')}
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                            <BarChart3 className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">Clustering Models</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Manage clustering models</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            View and configure all clustering models
                          </p>
                          <ArrowRight className="w-5 h-5 text-blue-600" />
                        </div>
                      </div>

                      {/* Channel Stats */}
                      <div className="p-6 bg-purple-50 dark:bg-purple-900/20 rounded-2xl">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center">
                            <Video className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">Channel Stats</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Database overview</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Total Channels</span>
                            <Badge className="bg-purple-600 text-white">
                              {formatNumber(stats.total_channels)}
                            </Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 dark:text-gray-400">YouTube Creators</span>
                            <Badge variant="outline">{formatNumber(stats.total_channels)}</Badge>
                          </div>
                          <div className="pt-2">
                            <Button
                              variant="outline"
                              className="w-full rounded-xl"
                              onClick={() => navigate('/admin/channels')}
                            >
                              View All Channels
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Time Series Accuracy */}
                      <div className="p-6 bg-green-50 dark:bg-green-900/20 rounded-2xl">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">Time Series Accuracy</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {accuracy ? `${accuracy.total_channels} channels` : 'Loading...'}
                            </p>
                          </div>
                        </div>
                        {accuracy ? (
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600 dark:text-gray-400">Subscriber MAPE</span>
                              <Badge className="bg-green-600 text-white hover:bg-green-700 font-semibold">
                                {(accuracy.subscriber_mape * 100).toFixed(2)}%
                              </Badge>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600 dark:text-gray-400">Subscriber MAE</span>
                              <Badge className="bg-green-600 text-white hover:bg-green-700 font-semibold">
                                {accuracy.subscriber_mae.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                              </Badge>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600 dark:text-gray-400">View Count MAPE</span>
                              <Badge className="bg-green-600 text-white hover:bg-green-700 font-semibold">
                                {(accuracy.view_mape * 100).toFixed(2)}%
                              </Badge>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600 dark:text-gray-400">View Count MAE</span>
                              <Badge className="bg-green-600 text-white hover:bg-green-700 font-semibold">
                                {accuracy.view_mae.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                              </Badge>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                          </div>
                        )}
                      </div>

                      {/* Admin Actions */}
                      <div className="p-6 bg-orange-50 dark:bg-orange-900/20 rounded-2xl">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-12 h-12 bg-orange-600 rounded-xl flex items-center justify-center">
                            <Shield className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">Admin Access</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Management tools</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Total Admins</span>
                            <Badge className="bg-orange-600 text-white">{stats.total_admins}</Badge>
                          </div>
                          <div className="pt-2">
                            <Button
                              variant="outline"
                              className="w-full rounded-xl mb-2"
                              onClick={() => navigate('/admin/users')}
                            >
                              Manage Users
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* System Status */}
            <Card className="mt-8 rounded-3xl border">
              <CardContent className="p-8">
                <h2 className="text-2xl font-semibold mb-6">
                  System Status
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div 
                    className="p-6 text-center rounded-2xl"
                    style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)' }}
                  >
                    <Server className="w-12 h-12 mx-auto mb-4 text-green-600" />
                    <h3 className="text-lg font-semibold mb-2 text-green-900 dark:text-green-100">
                      API Status
                    </h3>
                    <Badge className="bg-green-500 text-white hover:bg-green-600 mb-4">
                      Online & Running
                    </Badge>
                    <div className="w-full bg-green-200 rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{ width: '100%' }}></div>
                    </div>
                  </div>
                  
                  <div 
                    className="p-6 text-center rounded-2xl"
                    style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)' }}
                  >
                    <Database className="w-12 h-12 mx-auto mb-4 text-green-600" />
                    <h3 className="text-lg font-semibold mb-2 text-green-900 dark:text-green-100">
                      Database
                    </h3>
                    <Badge className="bg-green-500 text-white hover:bg-green-600 mb-4">
                      Connected
                    </Badge>
                    <div className="w-full bg-green-200 rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{ width: '95%' }}></div>
                    </div>
                  </div>
                  
                  <div 
                    className="p-6 text-center rounded-2xl"
                    style={{ backgroundColor: 'rgba(6, 182, 212, 0.1)' }}
                  >
                    <Shield className="w-12 h-12 mx-auto mb-4 text-cyan-600" />
                    <h3 className="text-lg font-semibold mb-2 text-cyan-900 dark:text-cyan-100">
                      Security
                    </h3>
                    <Badge className="bg-cyan-500 text-white hover:bg-cyan-600 mb-4">
                      JWT + OAuth Active
                    </Badge>
                    <div className="w-full bg-cyan-200 rounded-full h-2">
                      <div className="bg-cyan-600 h-2 rounded-full" style={{ width: '100%' }}></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>
    </div>
  );
};
