import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Edit,
  Camera,
  ShieldCheck,
  Building2,
  Calendar,
  Users,
  Lock,
  Download,
  Save,
  X,
  Search,
  Activity,
  Clock,
  Mail,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

// Profile Header Component
const ProfileHeader: React.FC<{ user: any; onEdit: () => void; onUpload: () => void }> = ({ user, onEdit, onUpload }) => {

  return (
    <motion.div 
      className="relative overflow-hidden rounded-3xl border border-primary/10 bg-card/80 backdrop-blur-xl"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.03),transparent_70%)]" />
      
      <CardContent className="relative p-8">
        <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
          {/* Avatar Section */}
          <motion.div 
            className="relative"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          >
            <Avatar className="w-32 h-32 border-4 border-primary/20 shadow-2xl">
              <AvatarImage src={user.profile_image} alt={user.full_name} />
              <AvatarFallback className="text-4xl font-bold bg-gradient-to-br from-primary to-secondary text-white">
                {user.full_name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <motion.button
              onClick={onUpload}
              className="absolute -bottom-2 -right-2 w-12 h-12 rounded-full bg-primary text-white shadow-lg flex items-center justify-center hover:bg-primary/90 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Camera className="w-5 h-5" />
            </motion.button>
          </motion.div>

          {/* User Info Section */}
          <div className="flex-1 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight">
                <span className="block text-foreground">{user.full_name}</span>
                <span className="block bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-accent">
                  Profile Management
                </span>
              </h1>
              
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-4">
                    <Badge 
                      className={`gap-1.5 font-semibold ${
                        user.role === 'admin' 
                      ? 'bg-red-500/20 text-red-600 border-red-500/30' 
                      : 'bg-blue-500/20 text-blue-600 border-blue-500/30'
                      }`}
                    >
                      {user.role === 'admin' ? (
                        <>
                          <ShieldCheck className="w-4 h-4" />
                          Administrator
                        </>
                      ) : (
                        <>
                          <Building2 className="w-4 h-4" />
                          Brand Account
                        </>
                      )}
                    </Badge>
                  </div>

              <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
                Manage your account settings, preferences, and security options with our comprehensive profile management system.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={onEdit}
                  className="gap-2 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
                >
                  <Edit className="w-4 h-4" />
                  Edit Profile
                </Button>
                <Button variant="outline" className="gap-2">
                  <Activity className="w-4 h-4" />
                  Activity
                </Button>
              </div>
            </motion.div>
          </div>

          {/* Quick Stats */}
          <motion.div 
            className="grid grid-cols-2 lg:grid-cols-1 gap-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <div className="text-center p-4 rounded-xl bg-primary/5 border border-primary/10">
              <Calendar className="w-6 h-6 text-primary mx-auto mb-2" />
              <div className="text-sm text-muted-foreground">Member Since</div>
              <div className="font-semibold text-sm">
                {new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              </div>
            </div>
            <div className="text-center p-4 rounded-xl bg-secondary/5 border border-secondary/10">
              <Activity className="w-6 h-6 text-secondary mx-auto mb-2" />
              <div className="text-sm text-muted-foreground">Last Active</div>
              <div className="font-semibold text-sm">Now</div>
            </div>
          </motion.div>
        </div>
      </CardContent>
    </motion.div>
  );
};

// Account Info Card Component
const AccountInfoCard: React.FC<{ user: any; isEditing: boolean; onSave: () => void; onCancel: () => void }> = ({ 
  user, isEditing, onSave, onCancel 
}) => {
  const [formData, setFormData] = useState({
    full_name: user.full_name,
    email: user.email,
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="w-full h-full"
    >
      <Card className="overflow-hidden h-full flex flex-col w-full">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-semibold flex items-center gap-2">
              <Users className="w-5 h-5" />
              Account Information
            </CardTitle>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button size="sm" onClick={onSave} className="gap-2">
                    <Save className="w-4 h-4" />
                    Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={onCancel} className="gap-2">
                    <X className="w-4 h-4" />
                    Cancel
                  </Button>
                </>
              ) : (
                <Button size="sm" variant="outline" className="gap-2">
                  <Edit className="w-4 h-4" />
                  Edit
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
            {/* Personal Information */}
            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  Full Name
                </label>
                {isEditing ? (
                  <Input
                    value={formData.full_name}
                    onChange={(e) => handleInputChange('full_name', e.target.value)}
                    className="rounded-xl"
                  />
                ) : (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/50">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium">{formData.full_name}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  Email Address
                </label>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/50">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">{formData.email}</span>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  User ID
                </label>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/50">
                  <Activity className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium font-mono text-sm">{user.id || 'N/A'}</span>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  Profile Completion
                </label>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/50">
                  <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">85%</span>
                  </div>
                  <span className="font-medium">85% Complete</span>
                </div>
              </div>
            </div>

            {/* Account Status */}
            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  Account Type
                </label>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/50">
                  {user.role === 'admin' ? (
                    <ShieldCheck className="w-4 h-4 text-red-500" />
                  ) : (
                    <Building2 className="w-4 h-4 text-blue-500" />
                  )}
                  <span className="font-medium capitalize">{user.role}</span>
                </div>
                  </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                      Member Since
                </label>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/50">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">
                        {new Date(user.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                  </span>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  Account Status
                </label>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/50">
                  <div className={`w-2 h-2 rounded-full ${user.is_active ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="font-medium">{user.is_active ? 'Active' : 'Inactive'}</span>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">
                  Last Login
                </label>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/50">
                  <Activity className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">Just now</span>
                </div>
                    </div>
                  </div>
                </div>

                {isEditing && (
                  <Alert className="mt-6 bg-blue-50 border-blue-200">
                    <AlertDescription className="text-blue-800">
                      Changes will be saved to your account. Some changes may require email verification.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
    </motion.div>
  );
};

// Activity Feed Component
const ActivityFeed: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const activities = [
    {
      id: '1',
      type: 'profile_update',
      title: 'Profile information updated',
      description: 'Changed phone number and location',
      timestamp: '2 hours ago',
      icon: <Edit className="w-4 h-4" />,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      id: '2',
      type: 'security',
      title: 'Password changed',
      description: 'Account password was successfully updated',
      timestamp: '1 day ago',
      icon: <Lock className="w-4 h-4" />,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      id: '3',
      type: 'login',
      title: 'Successful login',
      description: 'Logged in from Chrome on Windows',
      timestamp: '2 days ago',
      icon: <Activity className="w-4 h-4" />,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      id: '4',
      type: 'search',
      title: 'New search performed',
      description: 'Searched for "Tech Review" influencers',
      timestamp: '3 days ago',
      icon: <Search className="w-4 h-4" />,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
    {
      id: '5',
      type: 'login',
      title: 'Successful login',
      description: 'Logged in from Safari on Mac',
      timestamp: '4 days ago',
      icon: <Activity className="w-4 h-4" />,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      id: '6',
      type: 'search',
      title: 'New search performed',
      description: 'Searched for "Fashion" influencers',
      timestamp: '5 days ago',
      icon: <Search className="w-4 h-4" />,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
  ];

  const displayedActivities = isExpanded ? activities : activities.slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.4 }}
      className="w-full h-full"
    >
      <Card className="overflow-hidden h-full flex flex-col w-full">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <div className="space-y-4 flex-1">
            {displayedActivities.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="flex items-start gap-4 p-4 rounded-xl hover:bg-muted/50 transition-colors"
              >
                <div className={`p-2 rounded-lg ${activity.bgColor}`}>
                  <div className={activity.color}>
                    {activity.icon}
                  </div>
                    </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm">{activity.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1">{activity.description}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <Clock className="w-3 h-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{activity.timestamp}</span>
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
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full"
                  >
                {isExpanded ? 'Show Less' : `Show All ${activities.length} Activities`}
                  </Button>
            </div>
          )}
                </CardContent>
              </Card>
    </motion.div>
  );
};


export const Profile: React.FC = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  if (!user) {
    return null;
  }

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const handleSave = () => {
    // TODO: Implement save functionality
    setIsEditing(false);
    console.log('Saving profile changes...');
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleUploadPhoto = () => {
    // TODO: Implement photo upload
    console.log('Uploading photo...');
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Sophisticated Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background/98 to-background/95" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.03),transparent_50%)]" />
      
      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-r from-emerald-500/5 to-cyan-500/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-6 py-6 max-w-7xl relative z-10">
        {/* Profile Header */}
        <div className="mb-8">
          <ProfileHeader 
            user={user} 
            onEdit={handleEditToggle}
            onUpload={handleUploadPhoto}
          />
                          </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8 items-stretch">
          {/* Account Information - Takes 2 columns */}
          <div className="lg:col-span-2 flex">
            <AccountInfoCard 
              user={user}
              isEditing={isEditing}
              onSave={handleSave}
              onCancel={handleCancel}
            />
                        </div>

          {/* Activity Feed */}
          <div className="flex">
            <ActivityFeed />
                          </div>
                        </div>

        {/* Quick Actions Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <Card className="overflow-hidden">
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.9 }}
                >
                  <Badge 
                    variant="outline" 
                    className="px-6 py-2 text-sm font-medium border-primary/20 bg-primary/5 mb-6"
                  >
                    <Sparkles className="w-4 h-4 mr-2 text-primary" />
                    Quick Actions
                  </Badge>
                </motion.div>
                
                <motion.h2 
                  className="text-3xl md:text-4xl font-black mb-4 tracking-tight"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 1.0 }}
                >
                  <span className="block text-foreground">Manage Your</span>
                  <span className="block bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-accent">
                    Account Efficiently
                  </span>
                </motion.h2>
                
                <motion.p 
                  className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 1.1 }}
                >
                  Access your most important account management tools and features in one place.
                </motion.p>
                          </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Security Center',
                    description: 'Manage passwords, 2FA, and security settings',
                    icon: <Lock className="w-6 h-6" />,
                    color: 'from-red-500 to-pink-500',
                    bgColor: 'from-red-500/10 to-pink-500/10',
                    borderColor: 'border-red-500/20',
                    action: () => console.log('Security Center'),
                  },
                  {
                    title: 'Data Export',
                    description: 'Download your account data and preferences',
                    icon: <Download className="w-6 h-6" />,
                    color: 'from-blue-500 to-cyan-500',
                    bgColor: 'from-blue-500/10 to-cyan-500/10',
                    borderColor: 'border-blue-500/20',
                    action: () => console.log('Data Export'),
                  },
                  {
                    title: 'Account Deletion',
                    description: 'Permanently delete your account and data',
                    icon: <LogOut className="w-6 h-6" />,
                    color: 'from-orange-500 to-red-500',
                    bgColor: 'from-orange-500/10 to-red-500/10',
                    borderColor: 'border-orange-500/20',
                    action: () => console.log('Account Deletion'),
                  },
                ].map((item, index) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 1.2 + index * 0.1 }}
                    whileHover={{ y: -4, scale: 1.02 }}
                    className={`p-6 text-center rounded-2xl border ${item.borderColor} bg-gradient-to-br ${item.bgColor} h-full flex flex-col items-center transition-all duration-300 hover:shadow-lg cursor-pointer`}
                    onClick={item.action}
                  >
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-4 text-white shadow-lg`}>
                      {item.icon}
                        </div>
                    <h3 className="text-lg font-bold mb-2 text-foreground">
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
