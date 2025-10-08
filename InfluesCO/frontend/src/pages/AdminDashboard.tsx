import React, { useState } from 'react';
import {
  Users,
  Megaphone,
  BarChart3,
  Settings,
  CheckCircle,
  TrendingUp,
  Database,
  Shield,
  Server,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  UserPlus,
  Video,
  Activity,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  color: 'primary' | 'success' | 'warning' | 'error' | 'info';
  trend?: number;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, subtitle, icon, color, trend }) => {
  const colorClasses = {
    primary: 'text-blue-600',
    success: 'text-green-600',
    warning: 'text-orange-600',
    error: 'text-red-600',
    info: 'text-cyan-600',
  };

  return (
    <Card
      className="h-full rounded-3xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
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
            {trend && (
              <div className="flex items-center gap-2">
                <TrendingUp className={`w-4 h-4 ${trend > 0 ? 'text-green-600' : 'text-red-600'}`} />
                <span className={`text-sm ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {trend > 0 ? '+' : ''}{trend}% from last month
                </span>
              </div>
            )}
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

interface RecentActivityItem {
  id: string;
  type: 'user' | 'system' | 'campaign';
  title: string;
  description: string;
  timestamp: string;
  icon: React.ReactNode;
  status: 'success' | 'warning' | 'info';
}

const recentActivities: RecentActivityItem[] = [
  {
    id: '1',
    type: 'user',
    title: 'New Brand Registration',
    description: 'TechCorp LLC registered as a new brand',
    timestamp: '2 hours ago',
    icon: <UserPlus className="w-5 h-5" />,
    status: 'success',
  },
  {
    id: '2',
    type: 'system',
    title: 'Database Backup Completed',
    description: 'Scheduled backup completed successfully',
    timestamp: '4 hours ago',
    icon: <Database className="w-5 h-5" />,
    status: 'success',
  },
  {
    id: '3',
    type: 'campaign',
    title: 'Campaign Analytics Updated',
    description: 'Monthly campaign performance metrics refreshed',
    timestamp: '6 hours ago',
    icon: <Activity className="w-5 h-5" />,
    status: 'info',
  },
];

const mockUsers = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Brand', status: 'Active', joinDate: '2024-01-15' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'Brand', status: 'Active', joinDate: '2024-02-20' },
  { id: 3, name: 'Mike Johnson', email: 'mike@example.com', role: 'Brand', status: 'Inactive', joinDate: '2024-03-10' },
];

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { theme: themeMode } = useThemeContext();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, userId: number) => {
    setAnchorEl(event.currentTarget);
    setSelectedUserId(userId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedUserId(null);
  };

  const handleUserAction = (action: string) => {
    console.log(`${action} user ${selectedUserId}`);
    handleMenuClose();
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

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <MetricCard
            title="Total Brands"
            value={247}
            subtitle="Registered brand accounts"
            icon={<Users className="w-10 h-10" />}
            color="primary"
            trend={12}
          />
          <MetricCard
            title="Influencers"
            value="12.5K"
            subtitle="YouTube creators in database"
            icon={<Video className="w-10 h-10" />}
            color="success"
            trend={8}
          />
          <MetricCard
            title="Active Campaigns"
            value={89}
            subtitle="Currently running campaigns"
            icon={<Megaphone className="w-10 h-10" />}
            color="info"
            trend={-3}
          />
          <MetricCard
            title="Revenue"
            value="$24.5K"
            subtitle="Monthly recurring revenue"
            icon={<TrendingUp className="w-10 h-10" />}
            color="warning"
            trend={15}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Admin Actions */}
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
                  >
                    <Users className="w-5 h-5 mr-3 flex-shrink-0" />
                    <div className="text-left">
                      <p className="font-semibold text-base">
                        Manage Users
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-normal">
                        View and manage brand accounts
                      </p>
                    </div>
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full justify-start h-auto p-4 rounded-xl"
                  >
                    <Video className="w-5 h-5 mr-3 flex-shrink-0" />
                    <div className="text-left">
                      <p className="font-semibold text-base">
                        Manage Influencers
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-normal">
                        Add and update creator profiles
                      </p>
                    </div>
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full justify-start h-auto p-4 rounded-xl"
                  >
                    <BarChart3 className="w-5 h-5 mr-3 flex-shrink-0" />
                    <div className="text-left">
                      <p className="font-semibold text-base">
                        Analytics
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-normal">
                        Platform usage and metrics
                      </p>
                    </div>
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full justify-start h-auto p-4 rounded-xl"
                  >
                    <Settings className="w-5 h-5 mr-3 flex-shrink-0" />
                    <div className="text-left">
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

          {/* Recent Activity */}
          <div className="lg:col-span-8">
            <Card className="rounded-3xl border">
              <CardContent className="p-8">
                <h2 className="text-2xl font-semibold mb-6">
                  Recent Activity
                </h2>
                <div className="space-y-0">
                  {recentActivities.map((activity, index) => (
                    <React.Fragment key={activity.id}>
                      <div className="flex items-start gap-4 py-4">
                        <div 
                          className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                            activity.status === 'success' ? 'bg-green-100 text-green-600' :
                            activity.status === 'warning' ? 'bg-orange-100 text-orange-600' :
                            'bg-blue-100 text-blue-600'
                          }`}
                        >
                          {activity.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-base mb-1">
                            {activity.title}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                            {activity.description}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-500">
                            {activity.timestamp}
                          </p>
                        </div>
                        <Badge 
                          variant="outline" 
                          className="flex-shrink-0 capitalize"
                        >
                          {activity.type}
                        </Badge>
                      </div>
                      {index < recentActivities.length - 1 && (
                        <div className="border-b" />
                      )}
                    </React.Fragment>
                  ))}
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

        {/* User Management Table */}
        <Card className="mt-8 rounded-3xl border">
          <CardContent className="p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">
                Recent Users
              </h2>
              <Button className="gap-2 rounded-xl">
                <UserPlus className="w-4 h-4" />
                Add User
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-semibold">Name</th>
                    <th className="text-left py-3 px-4 font-semibold">Email</th>
                    <th className="text-left py-3 px-4 font-semibold">Role</th>
                    <th className="text-left py-3 px-4 font-semibold">Status</th>
                    <th className="text-left py-3 px-4 font-semibold">Join Date</th>
                    <th className="text-right py-3 px-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {mockUsers.map((mockUser) => (
                    <tr key={mockUser.id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold"
                            style={{ backgroundColor: '#1976d2' }}
                          >
                            {mockUser.name.charAt(0)}
                          </div>
                          <span className="font-medium">{mockUser.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">{mockUser.email}</td>
                      <td className="py-4 px-4">
                        <Badge variant="outline">{mockUser.role}</Badge>
                      </td>
                      <td className="py-4 px-4">
                        <Badge 
                          className={mockUser.status === 'Active' 
                            ? 'bg-green-500 text-white hover:bg-green-600' 
                            : 'bg-gray-500 text-white hover:bg-gray-600'
                          }
                        >
                          {mockUser.status}
                        </Badge>
                      </td>
                      <td className="py-4 px-4">{new Date(mockUser.joinDate).toLocaleDateString()}</td>
                      <td className="py-4 px-4 text-right">
                        <button
                          onClick={(e) => handleMenuClick(e, mockUser.id)}
                          className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Action Menu */}
        {anchorEl && (
          <div 
            className="fixed inset-0 z-50"
            onClick={handleMenuClose}
          >
            <div 
              className="absolute bg-white dark:bg-gray-800 rounded-xl shadow-xl border py-2 min-w-[150px]"
              style={{
                top: anchorEl.getBoundingClientRect().bottom + 5,
                left: anchorEl.getBoundingClientRect().left - 100,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => handleUserAction('view')}
                className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>View</span>
              </button>
              <button
                onClick={() => handleUserAction('edit')}
                className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <Edit className="w-4 h-4" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => handleUserAction('delete')}
                className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-red-600"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
