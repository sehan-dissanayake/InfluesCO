import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle,
  Clock,
  Network,
} from 'lucide-react';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// Dummy data for clustering models
interface ClusteringModel {
  id: number;
  name: string;
  clusters: number;
  silhouetteScore: number;
  isActive: boolean;
  createdDate: string;
  totalChannels: number;
  averageClusterSize: number;
}

const dummyClusteringModels: ClusteringModel[] = [
  {
    id: 1,
    name: "kmeans_model_16-10-2025",
    clusters: 22,
    silhouetteScore: 0.0674,
    isActive: true,
    createdDate: "16 Oct 2025",
    totalChannels: 1247,
    averageClusterSize: 57,
  },
  {
    id: 2,
    name: "kmeans_model_09-10-2025",
    clusters: 18,
    silhouetteScore: 0.0621,
    isActive: false,
    createdDate: "09 Oct 2025",
    totalChannels: 1198,
    averageClusterSize: 67,
  },
  {
    id: 3,
    name: "kmeans_model_02-10-2025",
    clusters: 20,
    silhouetteScore: 0.0598,
    isActive: false,
    createdDate: "02 Oct 2025",
    totalChannels: 1156,
    averageClusterSize: 58,
  },
  {
    id: 4,
    name: "kmeans_model_25-09-2025",
    clusters: 19,
    silhouetteScore: 0.0643,
    isActive: false,
    createdDate: "25 Sep 2025",
    totalChannels: 1123,
    averageClusterSize: 59,
  },
];

export const AdminClusteringModels: React.FC = () => {
  const { theme: themeMode } = useThemeContext();
  const navigate = useNavigate();
  const [models, setModels] = useState<ClusteringModel[]>(dummyClusteringModels);

  const handleActivateModel = (modelId: number) => {
    setModels(
      models.map((m) => ({
        ...m,
        isActive: m.id === modelId,
      }))
    );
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
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Model Name</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    {activeModel.name}
                  </p>
                </div>
                
                <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Number of Clusters</p>
                  <p className="text-lg font-bold text-blue-600">
                    {activeModel.clusters}
                  </p>
                </div>
                
                <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Silhouette Score</p>
                  <p className="text-lg font-bold text-green-600">
                    {activeModel.silhouetteScore.toFixed(4)}
                  </p>
                </div>
                
                <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Channels</p>
                  <p className="text-lg font-bold text-purple-600">
                    {activeModel.totalChannels.toLocaleString()}
                  </p>
                </div>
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
            
            <div className="space-y-4">
              {models.map((model) => (
                <Card
                  key={model.id}
                  className={`rounded-2xl transition-all duration-300 hover:shadow-lg ${
                    model.isActive
                      ? 'border-2 border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      {/* Left Section - Model Info */}
                      <div className="flex items-center gap-6 flex-1">
                        {/* Model Icon & Name */}
                        <div className="flex items-center gap-4">
                          <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                            model.isActive
                              ? 'bg-blue-600'
                              : 'bg-gray-300 dark:bg-gray-700'
                          }`}>
                            <Network className="w-7 h-7 text-white" />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                              {model.name}
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <Clock className="w-4 h-4" />
                              {model.createdDate}
                            </div>
                          </div>
                        </div>

                        {/* Stats */}
                        <div className="hidden lg:flex items-center gap-8 ml-8">
                          <div className="text-center">
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Clusters</p>
                            <p className="text-2xl font-bold text-blue-600">{model.clusters}</p>
                          </div>
                          
                          <div className="text-center">
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Score</p>
                            <p className="text-2xl font-bold text-green-600">
                              {model.silhouetteScore.toFixed(4)}
                            </p>
                          </div>
                          
                          <div className="text-center">
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Channels</p>
                            <p className="text-2xl font-bold text-purple-600">
                              {model.totalChannels.toLocaleString()}
                            </p>
                          </div>
                          
                          <div className="text-center">
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Avg Size</p>
                            <p className="text-2xl font-bold text-orange-600">
                              {model.averageClusterSize}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Right Section - Action Button */}
                      <div className="flex items-center gap-4">
                        {model.isActive ? (
                          <Badge className="bg-green-600 text-white hover:bg-green-700 px-4 py-2 text-sm font-semibold">
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Active Model
                          </Badge>
                        ) : (
                          <Button
                            variant="outline"
                            className="px-6 py-2 font-semibold border-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-500"
                            onClick={() => handleActivateModel(model.id)}
                          >
                            Activate Model
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Mobile Stats */}
                    <div className="lg:hidden grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Clusters</p>
                        <p className="text-lg font-bold text-blue-600">{model.clusters}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Score</p>
                        <p className="text-lg font-bold text-green-600">
                          {model.silhouetteScore.toFixed(4)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Channels</p>
                        <p className="text-lg font-bold text-purple-600">
                          {model.totalChannels.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Avg Size</p>
                        <p className="text-lg font-bold text-orange-600">
                          {model.averageClusterSize}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
