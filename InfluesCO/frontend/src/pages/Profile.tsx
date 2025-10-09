import React, { useState } from 'react';
import {
  Edit,
  Camera,
  ShieldCheck,
  Building2,
  CheckCircle,
  AlertCircle,
  Calendar,
  Megaphone,
  TrendingUp,
  Users,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';

export const Profile: React.FC = () => {
  const { user } = useAuth();
  const { theme: themeMode } = useThemeContext();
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

  const handleUploadPhoto = () => {
    // TODO: Implement photo upload
    console.log('Uploading photo...');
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
        <div className="text-center mb-12 animate-fadeIn">
          <h1 
            className="text-5xl font-bold mb-6"
            style={{
              background: themeMode === 'dark'
                ? 'linear-gradient(45deg, #ffffff 30%, #e3f2fd 90%)'
                : 'linear-gradient(45deg, #1976d2 30%, #0d47a1 90%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Profile
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-[600px] mx-auto leading-relaxed">
            Manage your account information and preferences
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Profile Section */}
          <div className="lg:col-span-8">
            <Card
              className="rounded-3xl border transition-all duration-300 hover:shadow-2xl"
            >
              <CardContent className="p-8">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-3xl font-bold">
                    Account Information
                  </h2>
                  <Button
                    variant={isEditing ? 'default' : 'outline'}
                    onClick={isEditing ? handleSave : handleEditToggle}
                    className="gap-2 rounded-xl"
                  >
                    <Edit className="w-4 h-4" />
                    {isEditing ? 'Save Changes' : 'Edit Profile'}
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="mb-6">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Full Name
                    </p>
                    {isEditing ? (
                      <Input
                        defaultValue={user.full_name}
                        className="rounded-xl"
                      />
                    ) : (
                      <p className="text-base font-medium">
                        {user.full_name}
                      </p>
                    )}
                  </div>

                  <div className="mb-6">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Email Address
                    </p>
                    <div className="flex items-center gap-2">
                      <p className="text-base font-medium">
                        {user.email}
                      </p>
                      {user.is_verified ? (
                        <Badge variant="outline" className="gap-1 bg-green-50 text-green-700 border-green-200">
                          <CheckCircle className="w-3 h-3" />
                          Verified
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="gap-1 bg-orange-50 text-orange-700 border-orange-200">
                          <AlertCircle className="w-3 h-3" />
                          Not Verified
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="mb-6">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Account Type
                    </p>
                    <Badge 
                      className={`gap-1.5 font-semibold ${
                        user.role === 'admin' 
                          ? 'bg-red-500 text-white hover:bg-red-600' 
                          : 'bg-blue-500 text-white hover:bg-blue-600'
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

                  <div className="mb-6">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Account Status
                    </p>
                    <Badge 
                      className={`font-semibold ${
                        user.is_active 
                          ? 'bg-green-500 text-white hover:bg-green-600' 
                          : 'bg-red-500 text-white hover:bg-red-600'
                      }`}
                    >
                      {user.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>

                  <div className="mb-6 md:col-span-2">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Member Since
                    </p>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                      <p className="text-base font-medium">
                        {new Date(user.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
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
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4">
            <div className="flex flex-col gap-6">
              {/* Profile Photo Card */}
              <Card className="rounded-3xl border text-center">
                <CardContent className="p-8">
                  <div className="relative inline-block mb-6">
                    <div 
                      className="w-32 h-32 rounded-full mx-auto flex items-center justify-center text-5xl font-bold border-4"
                      style={{
                        borderColor: '#1976d2',
                        background: user.profile_image 
                          ? `url(${user.profile_image}) center/cover` 
                          : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                      }}
                    >
                      {!user.profile_image && user.full_name.charAt(0).toUpperCase()}
                    </div>
                    <button
                      onClick={handleUploadPhoto}
                      className="absolute bottom-0 right-0 w-10 h-10 rounded-full flex items-center justify-center text-white transition-colors"
                      style={{
                        backgroundColor: '#1976d2',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1565c0'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1976d2'}
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="text-2xl font-semibold mb-2">
                    {user.full_name}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 capitalize mb-4">
                    {user.role}
                  </p>
                  <Button
                    variant="outline"
                    className="w-full gap-2 rounded-xl"
                    onClick={handleUploadPhoto}
                  >
                    <Camera className="w-4 h-4" />
                    Change Photo
                  </Button>
                </CardContent>
              </Card>

              {/* Quick Stats Card */}
              <Card className="rounded-3xl border">
                <CardContent className="p-8">
                  <h3 className="text-xl font-semibold mb-6">
                    Quick Stats
                  </h3>
                  <div className="space-y-4">
                    {user.role === 'brand' ? (
                      <>
                        <div className="flex items-start gap-3 pb-4 border-b">
                          <Megaphone className="w-5 h-5 text-blue-600 mt-1" />
                          <div className="flex-1">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Campaigns Created
                            </p>
                            <p className="text-xl font-semibold">
                              0
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3 pb-4 border-b">
                          <Users className="w-5 h-5 text-green-600 mt-1" />
                          <div className="flex-1">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Influencers Contacted
                            </p>
                            <p className="text-xl font-semibold">
                              0
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <TrendingUp className="w-5 h-5 text-cyan-600 mt-1" />
                          <div className="flex-1">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Total Reach
                            </p>
                            <p className="text-xl font-semibold">
                              0
                            </p>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-start gap-3 pb-4 border-b">
                          <Users className="w-5 h-5 text-blue-600 mt-1" />
                          <div className="flex-1">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Users Managed
                            </p>
                            <p className="text-xl font-semibold">
                              0
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <BarChart3 className="w-5 h-5 text-green-600 mt-1" />
                          <div className="flex-1">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              System Uptime
                            </p>
                            <p className="text-xl font-semibold">
                              100%
                            </p>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
