import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle,
  Clock,
  Network,
  AlertCircle,
} from 'lucide-react';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import * as adminService from '../services/adminService';

interface ClusteringModel {
  run_uuid: string;
  model_path: string;
  name: string;
  clusters: number;
  silhouetteScore: number;
  isActive: boolean;
  createdDate: string;
  status: string;
}

export const AdminClusteringModels: React.FC = () => {
  const { theme: themeMode } = useThemeContext();
  const navigate = useNavigate();
  const [models, setModels] = useState<ClusteringModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activating, setActivating] = useState<string | null>(null);

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch all models and active model in parallel
      const [kmeansRuns, activeModelData] = await Promise.all([
        adminService.getKMeansRuns(),
        adminService.getActiveModel(),
      ]);

      console.log('KMeans Runs:', kmeansRuns);
      console.log('Active Model Data:', activeModelData);

      // Transform the data to match our interface
      const transformedModels: ClusteringModel[] = kmeansRuns.map((run) => ({
        run_uuid: run.run_uuid,
        model_path: run.model_path,
        name: extractModelName(run.model_path),
        clusters: run.k_value,
        silhouetteScore: run.silhouette_score,
        isActive: run.model_path === activeModelData.active_model_path,
        createdDate: formatDate(run.start_time),
        status: run.status,
      }));

      // Sort by date (newest first)
      transformedModels.sort((a, b) => 
        new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
      );

      console.log('Transformed Models:', transformedModels);
      
      // Check if active model exists in the list
      const activeModelInList = transformedModels.find(m => m.isActive);
      console.log('Active Model in List:', activeModelInList);
      
      // If active model is not in the list, add a placeholder with path info
      if (!activeModelInList && activeModelData.active_model_path) {
        console.log('Active model not found in list, using path only:', activeModelData.active_model_path);
        // Add a model entry with just the path information
        const activeModelEntry: ClusteringModel = {
          run_uuid: 'active-current',
          model_path: activeModelData.active_model_path,
          name: extractModelName(activeModelData.active_model_path),
          clusters: 0, // Unknown
          silhouetteScore: 0, // Unknown
          isActive: true,
          createdDate: 'N/A',
          status: 'ACTIVE',
        };
        transformedModels.unshift(activeModelEntry); // Add to beginning
      }

      setModels(transformedModels);
    } catch (err: any) {
      console.error('Error fetching models:', err);
      setError(err.response?.data?.detail || 'Failed to fetch clustering models');
    } finally {
      setLoading(false);
    }
  };

  const extractModelName = (modelPath: string): string => {
    // Extract filename from path: "Pipelines/models/kmeans_model_2025-10-19.joblib" -> "kmeans_model_2025-10-19"
    const parts = modelPath.split('/');
    const filename = parts[parts.length - 1];
    return filename.replace('.joblib', '');
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const handleActivateModel = async (modelPath: string) => {
    try {
      setActivating(modelPath);
      setError(null);
      
      await adminService.updateActiveModel({ model_path: modelPath });
      
      // Update local state
      setModels(
        models.map((m) => ({
          ...m,
          isActive: m.model_path === modelPath,
        }))
      );
    } catch (err: any) {
      console.error('Error activating model:', err);
      setError(err.response?.data?.detail || 'Failed to activate model');
    } finally {
      setActivating(null);
    }
  };

  const activeModel = models.find((m) => m.isActive);

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background gradient */}
      <div 
        className="absolute top-[10%] right-[5%] w-[40%] h-[60%] pointer-events-none z-0"
        style={{
          background: themeMode === 'dark'
            ? 'radial-gradient(circle, rgba(59, 130, 246, 0.08) 0%, rgba(59, 130, 246, 0) 70%)'
            : 'radial-gradient(circle, rgba(37, 99, 235, 0.04) 0%, rgba(37, 99, 235, 0) 70%)',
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
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 
                className="text-5xl font-bold"
                style={{
                  background: themeMode === 'dark'
                    ? 'linear-gradient(45deg, #ffffff 30%, #e3f2fd 90%)'
                    : 'linear-gradient(45deg, #1976d2 30%, #0d47a1 90%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Clustering Models
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Manage and configure channel clustering models
              </p>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert className="mb-6 bg-red-50 border-red-200">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading clustering models...</p>
          </div>
        ) : (
          <>
            {/* Active Model Summary */}
            {activeModel && (
              <Card className="mb-8 rounded-3xl border-2 border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900">
                <CardContent className="p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <CheckCircle className="w-6 h-6 text-blue-600" />
                    <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                      Currently Active Model
                    </h2>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Model Name</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        {activeModel.name}
                      </p>
                    </div>
                    
                    <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Number of Clusters (K)</p>
                      <p className="text-lg font-bold text-blue-600">
                        {activeModel.clusters > 0 ? activeModel.clusters : 'N/A'}
                      </p>
                    </div>
                    
                    <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Silhouette Score</p>
                      <p className="text-lg font-bold text-green-600">
                        {activeModel.silhouetteScore > 0 ? activeModel.silhouetteScore.toFixed(4) : 'N/A'}
                      </p>
                    </div>

                    <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Status</p>
                      <Badge 
                        className={`text-sm font-semibold ${
                          activeModel.status === 'FINISHED' 
                            ? 'bg-green-600 text-white hover:bg-green-700' 
                            : activeModel.status === 'ACTIVE'
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-yellow-600 text-white hover:bg-yellow-700'
                        }`}
                      >
                        {activeModel.status}
                      </Badge>
                    </div>
                  </div>

                  {/* Model Path Display */}
                  <div className="mt-6 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Model Path</p>
                    <p className="text-sm font-mono text-gray-900 dark:text-gray-100 break-all">
                      {activeModel.model_path}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* All Models List */}
            <Card className="rounded-3xl border">
              <CardContent className="p-8">
                <h2 className="text-2xl font-semibold mb-6 text-gray-900 dark:text-gray-100">
                  All Clustering Models
                </h2>
                
                {models.length === 0 ? (
                  <div className="text-center py-12">
                    <BarChart3 className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600 dark:text-gray-400">No clustering models found</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {models.map((model) => (
                      <Card
                        key={model.run_uuid}
                        className={`rounded-2xl transition-all duration-300 hover:shadow-lg ${
                          model.isActive
                            ? 'border-2 border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                            : 'border border-gray-200 dark:border-gray-700'
                        }`}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between flex-wrap gap-4">
                            {/* Left Section - Model Info */}
                            <div className="flex items-center gap-6 flex-1 min-w-0">
                              {/* Model Icon & Name */}
                              <div className="flex items-center gap-4">
                                <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${
                                  model.isActive
                                    ? 'bg-blue-600'
                                    : 'bg-gray-300 dark:bg-gray-700'
                                }`}>
                                  <Network className="w-7 h-7 text-white" />
                                </div>
                                <div className="min-w-0">
                                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 truncate">
                                    {model.name}
                                  </h3>
                                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                    <Clock className="w-4 h-4 flex-shrink-0" />
                                    <span>{model.createdDate}</span>
                                    {model.status && (
                                      <Badge 
                                        variant="outline" 
                                        className={`ml-2 ${
                                          model.status === 'FINISHED' 
                                            ? 'bg-green-50 text-green-700 border-green-200' 
                                            : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                        }`}
                                      >
                                        {model.status}
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Stats */}
                              <div className="hidden lg:flex items-center gap-8 ml-8">
                                <div className="text-center">
                                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Clusters (K)</p>
                                  <p className="text-2xl font-bold text-blue-600">{model.clusters}</p>
                                </div>
                                
                                <div className="text-center">
                                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Silhouette Score</p>
                                  <p className="text-2xl font-bold text-green-600">
                                    {model.silhouetteScore.toFixed(4)}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Right Section - Action Button */}
                            <div className="flex items-center gap-4 flex-shrink-0">
                              {model.isActive ? (
                                <Badge className="bg-green-600 text-white hover:bg-green-700 px-4 py-2 text-sm font-semibold">
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Active Model
                                </Badge>
                              ) : (
                                <Button
                                  variant="outline"
                                  className="px-6 py-2 font-semibold border-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-500"
                                  onClick={() => handleActivateModel(model.model_path)}
                                  disabled={activating === model.model_path}
                                >
                                  {activating === model.model_path ? 'Activating...' : 'Activate Model'}
                                </Button>
                              )}
                            </div>
                          </div>

                          {/* Mobile Stats */}
                          <div className="lg:hidden grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <div>
                              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Clusters (K)</p>
                              <p className="text-lg font-bold text-blue-600">{model.clusters}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Silhouette Score</p>
                              <p className="text-lg font-bold text-green-600">
                                {model.silhouetteScore.toFixed(4)}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};
