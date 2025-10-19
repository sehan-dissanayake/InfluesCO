import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Video,
  Search,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Grid3x3,
  List,
} from 'lucide-react';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import * as adminService from '../services/adminService';

interface Channel extends adminService.Channel {}

export const AdminChannels: React.FC = () => {
  const navigate = useNavigate();
  const { theme: themeMode } = useThemeContext();
  
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // View mode - default to list
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  
  // Pagination - 100 per page
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageInput, setPageInput] = useState('1');
  const pageSize = 100;
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  
  // Delete confirmation
  const [deletingChannelId, setDeletingChannelId] = useState<string | null>(null);
  const [deletingChannelName, setDeletingChannelName] = useState<string>('');

  useEffect(() => {
    fetchChannels();
  }, [currentPage, searchTerm]);

  useEffect(() => {
    setPageInput(currentPage.toString());
  }, [currentPage]);

  const fetchChannels = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await adminService.getAllChannels(
        currentPage,
        pageSize,
        searchTerm || undefined
      );
      
      setChannels(response.channels);
      setTotal(response.total);
      setTotalPages(response.total_pages);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch channels');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handlePageInputChange = (value: string) => {
    setPageInput(value);
  };

  const handlePageInputSubmit = () => {
    const pageNum = parseInt(pageInput);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum);
    } else {
      setPageInput(currentPage.toString());
    }
  };

  const handlePageInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handlePageInputSubmit();
    }
  };

  const handleDelete = async (channelId: string) => {
    try {
      setError(null);
      await adminService.deleteChannel(channelId);
      setSuccess('Channel deleted successfully');
      setDeletingChannelId(null);
      setDeletingChannelName('');
      fetchChannels();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to delete channel');
      setDeletingChannelId(null);
      setDeletingChannelName('');
    }
  };

  const formatNumber = (num: string): string => {
    const value = parseInt(num);
    if (value >= 1000000) {
      return (value / 1000000).toFixed(1) + 'M';
    }
    if (value >= 1000) {
      return (value / 1000).toFixed(1) + 'K';
    }
    return value.toString();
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
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate('/admin/dashboard')}
            className="mb-4"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          
          <h1 
            className="text-4xl font-bold mb-2"
            style={{
              background: themeMode === 'dark'
                ? 'linear-gradient(45deg, #ffffff 30%, #e3f2fd 90%)'
                : 'linear-gradient(45deg, #1976d2 30%, #0d47a1 90%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Channel Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage all YouTube channels in the database
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <Alert className="mb-4 bg-red-50 border-red-200">
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}
        
        {success && (
          <Alert className="mb-4 bg-green-50 border-green-200">
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        {/* Search and View Toggle */}
        <Card className="mb-6 rounded-3xl border">
          <CardContent className="p-6">
            <div className="flex gap-4 items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search channels by name..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700"
                />
              </div>
              
              {/* View Mode Toggle */}
              <div className="flex gap-2 border rounded-xl p-1">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'list'
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                  title="List view"
                >
                  <List className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                  title="Grid view"
                >
                  <Grid3x3 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Channels Grid */}
        <Card className="rounded-3xl border">
          <CardContent className="p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold flex items-center gap-2">
                <Video className="w-6 h-6" />
                Channels ({total})
              </h2>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-gray-600">Loading channels...</p>
              </div>
            ) : channels.length === 0 ? (
              <div className="text-center py-12">
                <Video className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">No channels found</p>
              </div>
            ) : (
              <>
                {/* Grid View */}
                {viewMode === 'grid' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {channels.map((channel) => (
                      <Card key={channel.id} className="rounded-2xl border hover:shadow-lg transition-shadow">
                        <CardContent className="p-0">
                          {/* Thumbnail */}
                          <div className="relative">
                            <img
                              src={channel.thumbnail_url}
                              alt={channel.title}
                              className="w-full h-48 object-cover rounded-t-2xl"
                            />
                            {channel.cluster_id !== null && channel.cluster_id !== undefined && (
                              <Badge 
                                className="absolute top-2 right-2 bg-blue-600 text-white"
                              >
                                Cluster {channel.cluster_id}
                              </Badge>
                            )}
                          </div>

                          {/* Content */}
                          <div className="p-4">
                            <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                              {channel.title}
                            </h3>
                            
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                              {channel.description || 'No description available'}
                            </p>

                            {/* Stats */}
                            <div className="grid grid-cols-3 gap-2 mb-4">
                              <div className="text-center p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                                <p className="text-xs text-gray-600 dark:text-gray-300">Subscribers</p>
                                <p className="font-semibold text-sm dark:text-white">
                                  {formatNumber(channel.subscriber_count)}
                                </p>
                              </div>
                              <div className="text-center p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                                <p className="text-xs text-gray-600 dark:text-gray-300">Videos</p>
                                <p className="font-semibold text-sm dark:text-white">
                                  {formatNumber(channel.video_count)}
                                </p>
                              </div>
                              <div className="text-center p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                                <p className="text-xs text-gray-600 dark:text-gray-300">Views</p>
                                <p className="font-semibold text-sm dark:text-white">
                                  {formatNumber(channel.view_count)}
                                </p>
                              </div>
                            </div>

                            {/* Country */}
                            {channel.country && (
                              <Badge variant="outline" className="mb-3">
                                {channel.country}
                              </Badge>
                            )}

                            {/* Actions */}
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                className="flex-1 rounded-xl text-sm h-9"
                                onClick={() => window.open(`https://youtube.com/channel/${channel.channel_id}`, '_blank')}
                              >
                                <ExternalLink className="w-3 h-3 mr-1" />
                                View
                              </Button>
                              <Button
                                variant="outline"
                                className="rounded-xl text-sm text-red-600 hover:bg-red-50 h-9 px-3"
                                onClick={() => {
                                  setDeletingChannelId(channel.id);
                                  setDeletingChannelName(channel.title);
                                }}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {/* List View */}
                {viewMode === 'list' && (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4 font-semibold">Channel</th>
                          <th className="text-left py-3 px-4 font-semibold">Subscribers</th>
                          <th className="text-left py-3 px-4 font-semibold">Videos</th>
                          <th className="text-left py-3 px-4 font-semibold">Views</th>
                          <th className="text-left py-3 px-4 font-semibold">Country</th>
                          <th className="text-left py-3 px-4 font-semibold">Cluster</th>
                          <th className="text-right py-3 px-4 font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {channels.map((channel) => (
                          <tr key={channel.id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={channel.thumbnail_url}
                                  alt={channel.title}
                                  className="w-16 h-12 object-cover rounded-lg"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="font-medium line-clamp-1">{channel.title}</p>
                                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-1">
                                    {channel.description || 'No description'}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <span className="font-semibold">
                                {formatNumber(channel.subscriber_count)}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span className="font-semibold">
                                {formatNumber(channel.video_count)}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span className="font-semibold">
                                {formatNumber(channel.view_count)}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              {channel.country ? (
                                <Badge variant="outline">{channel.country}</Badge>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                            <td className="py-4 px-4">
                              {channel.cluster_id !== null && channel.cluster_id !== undefined ? (
                                <Badge className="bg-blue-600 text-white">
                                  {channel.cluster_id}
                                </Badge>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                            <td className="py-4 px-4 text-right">
                              <div className="flex justify-end gap-2">
                                <button
                                  onClick={() => window.open(`https://youtube.com/channel/${channel.channel_id}`, '_blank')}
                                  className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg transition-colors"
                                  title="View on YouTube"
                                >
                                  <ExternalLink className="w-4 h-4 text-blue-600" />
                                </button>
                                <button
                                  onClick={() => {
                                    setDeletingChannelId(channel.id);
                                    setDeletingChannelName(channel.title);
                                  }}
                                  className="p-2 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg transition-colors"
                                  title="Delete channel"
                                >
                                  <Trash2 className="w-4 h-4 text-red-600" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Pagination */}
                <div className="flex justify-between items-center mt-8 flex-wrap gap-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, total)} of {total} channels
                  </p>
                  <div className="flex gap-2 items-center">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="rounded-xl"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Previous
                    </Button>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Page</span>
                      <input
                        type="number"
                        min="1"
                        max={totalPages}
                        value={pageInput}
                        onChange={(e) => handlePageInputChange(e.target.value)}
                        onKeyPress={handlePageInputKeyPress}
                        onBlur={handlePageInputSubmit}
                        className="w-16 px-2 py-1 border rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700"
                      />
                      <span className="text-sm text-gray-600 dark:text-gray-400">of {totalPages}</span>
                    </div>
                    
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="rounded-xl"
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Modal */}
      {deletingChannelId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4 rounded-3xl">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-8 h-8 text-red-600" />
                </div>
                <h3 className="text-2xl font-semibold mb-2">Delete Channel</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-2">
                  Are you sure you want to delete this channel?
                </p>
                <p className="font-semibold text-lg">
                  {deletingChannelName}
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  This action cannot be undone.
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setDeletingChannelId(null);
                    setDeletingChannelName('');
                  }}
                  className="flex-1 rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleDelete(deletingChannelId)}
                  className="flex-1 rounded-xl bg-red-600 hover:bg-red-700"
                >
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
