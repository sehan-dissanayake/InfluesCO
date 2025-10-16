import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  RefreshCw,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import * as adminService from '../services/adminService';

export const AdminWorkflowHistory: React.FC = () => {
  const { theme: themeMode } = useThemeContext();
  const navigate = useNavigate();
  
  const [workflows, setWorkflows] = useState<adminService.WorkflowHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const pageSize = 50;

  useEffect(() => {
    fetchWorkflows();
  }, [page, statusFilter, searchQuery]);

  const fetchWorkflows = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getWorkflowHistory(
        page,
        pageSize,
        statusFilter || undefined,
        searchQuery || undefined
      );
      setWorkflows(data.workflows);
      setTotalPages(data.total_pages);
      setTotal(data.total);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch workflow history');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setSearchQuery(searchInput);
    setPage(1);
  };

  const handleFilterChange = (status: string) => {
    setStatusFilter(status === statusFilter ? '' : status);
    setPage(1);
  };

  const getStatusIcon = (status: string) => {
    switch (status.toUpperCase()) {
      case 'SUCCESS':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'FAILED':
      case 'ERROR':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'RUNNING':
        return <Clock className="w-5 h-5 text-blue-600 animate-spin" />;
      default:
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case 'SUCCESS':
        return <Badge className="bg-green-600 text-white">Success</Badge>;
      case 'FAILED':
      case 'ERROR':
        return <Badge className="bg-red-600 text-white">Failed</Badge>;
      case 'RUNNING':
        return <Badge className="bg-blue-600 text-white">Running</Badge>;
      default:
        return <Badge className="bg-yellow-600 text-white">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: 'UTC',
      timeZoneName: 'short'
    }).format(date);
  };

  const formatWorkflowName = (name: string) => {
    return name
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background gradient */}
      <div 
        className="absolute top-[10%] right-[5%] w-[40%] h-[60%] pointer-events-none z-0"
        style={{
          background: themeMode === 'dark'
            ? 'radial-gradient(circle, rgba(34, 197, 94, 0.08) 0%, rgba(34, 197, 94, 0) 70%)'
            : 'radial-gradient(circle, rgba(22, 163, 74, 0.04) 0%, rgba(22, 163, 74, 0) 70%)',
        }}
      />

      <div className="container max-w-7xl mx-auto px-4 py-16 relative z-10">
        {/* Header Section */}
        <div className="mb-12">
          <Button
            variant="ghost"
            className="mb-6 hover:bg-gray-100 dark:hover:bg-gray-800"
            onClick={() => navigate('/admin/dashboard')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>

          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
              <RefreshCw className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 
                className="text-5xl font-bold"
                style={{
                  background: themeMode === 'dark'
                    ? 'linear-gradient(45deg, #ffffff 30%, #dcfce7 90%)'
                    : 'linear-gradient(45deg, #16a34a 30%, #15803d 90%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Workflow History
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Monitor automated workflow executions and logs
              </p>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert className="mb-6 bg-red-50 border-red-200">
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {/* Filters and Search */}
        <Card className="mb-6 rounded-3xl border">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search workflow name..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <Button
                  onClick={handleSearch}
                  className="bg-green-600 hover:bg-green-700 text-white px-6"
                >
                  Search
                </Button>
              </div>

              {/* Status Filters */}
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <Button
                  variant={statusFilter === 'SUCCESS' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleFilterChange('SUCCESS')}
                  className={statusFilter === 'SUCCESS' ? 'bg-green-600 hover:bg-green-700' : ''}
                >
                  Success
                </Button>
                <Button
                  variant={statusFilter === 'FAILED' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleFilterChange('FAILED')}
                  className={statusFilter === 'FAILED' ? 'bg-red-600 hover:bg-red-700' : ''}
                >
                  Failed
                </Button>
                <Button
                  variant={statusFilter === 'RUNNING' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleFilterChange('RUNNING')}
                  className={statusFilter === 'RUNNING' ? 'bg-blue-600 hover:bg-blue-700' : ''}
                >
                  Running
                </Button>
              </div>

              {/* Refresh */}
              <Button
                variant="outline"
                onClick={fetchWorkflows}
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            {/* Active Filters Display */}
            {(statusFilter || searchQuery) && (
              <div className="mt-4 flex items-center gap-2 flex-wrap">
                <span className="text-sm text-gray-600 dark:text-gray-400">Active filters:</span>
                {statusFilter && (
                  <Badge variant="outline" className="gap-2">
                    Status: {statusFilter}
                    <button onClick={() => setStatusFilter('')} className="hover:text-red-600">×</button>
                  </Badge>
                )}
                {searchQuery && (
                  <Badge variant="outline" className="gap-2">
                    Search: {searchQuery}
                    <button onClick={() => { setSearchQuery(''); setSearchInput(''); }} className="hover:text-red-600">×</button>
                  </Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Workflow List */}
        <Card className="rounded-3xl border">
          <CardContent className="p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                Workflow Executions
              </h2>
              <Badge variant="outline" className="text-lg px-4 py-1">
                {total.toLocaleString()} total runs
              </Badge>
            </div>

            {/* Loading State */}
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
                <p className="mt-4 text-gray-600">Loading workflow history...</p>
              </div>
            ) : workflows.length === 0 ? (
              <div className="text-center py-12">
                <RefreshCw className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <p className="text-xl text-gray-600 dark:text-gray-400">No workflow runs found</p>
              </div>
            ) : (
              <>
                {/* Workflow Cards */}
                <div className="space-y-4">
                  {workflows.map((workflow) => (
                    <Card
                      key={workflow.id}
                      className="rounded-2xl border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all"
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          {/* Status Icon */}
                          <div className="flex-shrink-0 mt-1">
                            {getStatusIcon(workflow.status)}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4 mb-2">
                              <div className="flex-1">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">
                                  {formatWorkflowName(workflow.workflow_name)}
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                                  {workflow.workflow_name}
                                </p>
                              </div>
                              {getStatusBadge(workflow.status)}
                            </div>

                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-3">
                              <Calendar className="w-4 h-4" />
                              <span>{formatDate(workflow.run_timestamp_utc)}</span>
                            </div>

                            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                              <p className="text-sm text-gray-700 dark:text-gray-300">
                                {workflow.message}
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-between">
                    <Button
                      variant="outline"
                      onClick={() => setPage(page - 1)}
                      disabled={page === 1}
                    >
                      Previous
                    </Button>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Page {page} of {totalPages}
                      </span>
                    </div>
                    
                    <Button
                      variant="outline"
                      onClick={() => setPage(page + 1)}
                      disabled={page === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
