import React from 'react';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import type { ChannelPredictions } from '../services/channelService';
import { channelService } from '../services/channelService';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

interface PredictionChartsProps {
  predictions: ChannelPredictions;
  currentSubscribers: number;
  currentViews: number;
  themeMode: string;
}

export const PredictionCharts: React.FC<PredictionChartsProps> = ({ 
  predictions, 
  currentSubscribers, 
  currentViews, 
  themeMode 
}) => {
  const firstPrediction = predictions.subscriber_growth[0];
  const lastPrediction = predictions.subscriber_growth[predictions.subscriber_growth.length - 1];
  
  const subscriberGrowth = lastPrediction.predicted_subscriber_count - firstPrediction.predicted_subscriber_count;
  const viewGrowth = lastPrediction.predicted_view_count - firstPrediction.predicted_view_count;
  
  const subscriberGrowthPercent = ((subscriberGrowth / currentSubscribers) * 100);
  const viewGrowthPercent = ((viewGrowth / currentViews) * 100);

  const chartData = predictions.subscriber_growth.map((item, index) => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    subscribers: item.predicted_subscriber_count,
    views: predictions.view_count_growth[index]?.predicted_view_count || 0,
  }));

  const fullChartData = [
    {
      date: 'Today',
      subscribers: currentSubscribers,
      views: currentViews,
    },
    ...chartData,
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          className="p-3 rounded-lg border"
          style={{
            backgroundColor: themeMode === 'dark' ? 'rgba(18, 20, 50, 0.95)' : 'rgba(255, 255, 255, 0.95)',
            borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.3)' : 'rgba(0, 98, 255, 0.2)',
          }}
        >
          <p className="font-semibold mb-2 text-sm">
            {label}
          </p>
          {payload.map((entry: any, index: number) => (
            <p
              key={index}
              className="text-xs"
              style={{ color: entry.color }}
            >
              {entry.name}: {channelService.formatNumber(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const chartColors = {
    subscribers: themeMode === 'dark' ? '#4ade80' : '#16a34a',
    views: themeMode === 'dark' ? '#60a5fa' : '#2563eb',
    grid: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
    text: themeMode === 'dark' ? '#94a3b8' : '#64748b',
  };

  return (
    <Card
      className="rounded-2xl transition-all hover:-translate-y-1"
      style={{
        background: themeMode === 'dark'
          ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
          : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
        border: themeMode === 'dark' 
          ? '1px solid rgba(91, 141, 239, 0.15)' 
          : '1px solid rgba(0, 98, 255, 0.08)',
        boxShadow: themeMode === 'dark'
          ? '0 8px 24px rgba(0, 0, 0, 0.2)'
          : '0 8px 24px rgba(0, 98, 255, 0.1)',
      }}
    >
      <CardContent className="p-6">
        <div className="flex items-center mb-4">
          <Activity className="w-5 h-5 mr-2 text-blue-600 dark:text-blue-400" />
          <h3 className="text-xl font-semibold">
            Growth Predictions ({predictions.forecast_period_days} Days)
          </h3>
        </div>
        
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          Predictions generated using {predictions.model_type} model on {new Date(predictions.generated_at).toLocaleDateString()}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div
            className="p-4 rounded-xl border"
            style={{
              backgroundColor: themeMode === 'dark' ? 'rgba(74, 222, 128, 0.1)' : 'rgba(22, 163, 58, 0.05)',
              borderColor: themeMode === 'dark' ? 'rgba(74, 222, 128, 0.2)' : 'rgba(22, 163, 58, 0.1)',
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Subscriber Growth
              </p>
              {subscriberGrowth >= 0 ? (
                <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
              )}
            </div>
            <p 
              className="text-3xl font-bold mb-1"
              style={{ 
                color: subscriberGrowth >= 0 
                  ? (themeMode === 'dark' ? '#4ade80' : '#16a34a')
                  : (themeMode === 'dark' ? '#f87171' : '#dc2626')
              }}
            >
              {subscriberGrowth >= 0 ? '+' : ''}{channelService.formatNumber(subscriberGrowth)}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {subscriberGrowthPercent >= 0 ? '+' : ''}{subscriberGrowthPercent.toFixed(2)}% from current
            </p>
            <div className="flex justify-between mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Current</p>
                <p className="text-sm font-semibold">
                  {channelService.formatNumber(currentSubscribers)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-600 dark:text-gray-400">Projected</p>
                <p className="text-sm font-semibold">
                  {channelService.formatNumber(lastPrediction.predicted_subscriber_count)}
                </p>
              </div>
            </div>
          </div>

          <div
            className="p-4 rounded-xl border"
            style={{
              backgroundColor: themeMode === 'dark' ? 'rgba(96, 165, 250, 0.1)' : 'rgba(37, 99, 235, 0.05)',
              borderColor: themeMode === 'dark' ? 'rgba(96, 165, 250, 0.2)' : 'rgba(37, 99, 235, 0.1)',
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                View Count Growth
              </p>
              {viewGrowth >= 0 ? (
                <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
              )}
            </div>
            <p 
              className="text-3xl font-bold mb-1"
              style={{ 
                color: viewGrowth >= 0 
                  ? (themeMode === 'dark' ? '#60a5fa' : '#2563eb')
                  : (themeMode === 'dark' ? '#f87171' : '#dc2626')
              }}
            >
              {viewGrowth >= 0 ? '+' : ''}{channelService.formatNumber(viewGrowth)}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {viewGrowthPercent >= 0 ? '+' : ''}{viewGrowthPercent.toFixed(2)}% from current
            </p>
            <div className="flex justify-between mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Current</p>
                <p className="text-sm font-semibold">
                  {channelService.formatNumber(currentViews)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-600 dark:text-gray-400">Projected</p>
                <p className="text-sm font-semibold">
                  {channelService.formatNumber(lastPrediction.predicted_view_count)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-lg font-semibold mb-3">
            Subscriber Forecast
          </h4>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={fullChartData}>
              <defs>
                <linearGradient id="colorSubscribers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColors.subscribers} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={chartColors.subscribers} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
              <XAxis 
                dataKey="date" 
                stroke={chartColors.text}
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke={chartColors.text}
                style={{ fontSize: '12px' }}
                tickFormatter={(value: number) => channelService.formatNumber(value)}
                domain={['dataMin - (dataMax - dataMin) * 0.1', 'dataMax + (dataMax - dataMin) * 0.1']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="subscribers"
                stroke={chartColors.subscribers}
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorSubscribers)"
                name="Subscribers"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div>
          <h4 className="text-lg font-semibold mb-3">
            View Count Forecast
          </h4>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={fullChartData}>
              <defs>
                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColors.views} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={chartColors.views} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
              <XAxis 
                dataKey="date" 
                stroke={chartColors.text}
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke={chartColors.text}
                style={{ fontSize: '12px' }}
                tickFormatter={(value: number) => channelService.formatNumber(value)}
                domain={['dataMin - (dataMax - dataMin) * 0.1', 'dataMax + (dataMax - dataMin) * 0.1']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="views"
                stroke={chartColors.views}
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorViews)"
                name="Views"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
