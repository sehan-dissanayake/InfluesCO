import React from 'react';
import { Box, Typography, Card, CardContent, Grid, Paper, useTheme } from '@mui/material';
import { TrendingUp, TrendingDown, Timeline } from '@mui/icons-material';
import type { ChannelPredictions } from '../services/channelService';
import { channelService } from '../services/channelService';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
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
  const muiTheme = useTheme();
  const firstPrediction = predictions.subscriber_growth[0];
  const lastPrediction = predictions.subscriber_growth[predictions.subscriber_growth.length - 1];
  
  const subscriberGrowth = lastPrediction.predicted_subscriber_count - firstPrediction.predicted_subscriber_count;
  const viewGrowth = lastPrediction.predicted_view_count - firstPrediction.predicted_view_count;
  
  const subscriberGrowthPercent = ((subscriberGrowth / currentSubscribers) * 100);
  const viewGrowthPercent = ((viewGrowth / currentViews) * 100);

  // Prepare chart data - combine subscriber and view data
  const chartData = predictions.subscriber_growth.map((item, index) => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    subscribers: item.predicted_subscriber_count,
    views: predictions.view_count_growth[index]?.predicted_view_count || 0,
  }));

  // Add current values as the first data point
  const fullChartData = [
    {
      date: 'Today',
      subscribers: currentSubscribers,
      views: currentViews,
    },
    ...chartData,
  ];

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Paper
          sx={{
            p: 2,
            bgcolor: themeMode === 'dark' ? 'rgba(18, 20, 50, 0.95)' : 'rgba(255, 255, 255, 0.95)',
            border: '1px solid',
            borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.3)' : 'rgba(0, 98, 255, 0.2)',
          }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
            {label}
          </Typography>
          {payload.map((entry: any, index: number) => (
            <Typography
              key={index}
              variant="caption"
              sx={{ display: 'block', color: entry.color }}
            >
              {entry.name}: {channelService.formatNumber(entry.value)}
            </Typography>
          ))}
        </Paper>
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
      elevation={themeMode === 'dark' ? 4 : 2}
      sx={{
        background: themeMode === 'dark'
          ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
          : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
        border: '1px solid',
        borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
        borderRadius: 3,
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: themeMode === 'dark'
            ? '0 20px 40px rgba(0, 0, 0, 0.3)'
            : '0 20px 40px rgba(0, 98, 255, 0.15)',
        }
      }}
    >
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Timeline sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Growth Predictions ({predictions.forecast_period_days} Days)
          </Typography>
        </Box>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          Predictions generated using {predictions.model_type} model on {new Date(predictions.generated_at).toLocaleDateString()}
        </Typography>

        {/* Summary Statistics */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Paper
              sx={{
                p: 3,
                bgcolor: themeMode === 'dark' ? 'rgba(74, 222, 128, 0.1)' : 'rgba(22, 163, 58, 0.05)',
                border: '1px solid',
                borderColor: themeMode === 'dark' ? 'rgba(74, 222, 128, 0.2)' : 'rgba(22, 163, 58, 0.1)',
                borderRadius: 2,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Subscriber Growth
                </Typography>
                {subscriberGrowth >= 0 ? (
                  <TrendingUp sx={{ color: 'success.main' }} />
                ) : (
                  <TrendingDown sx={{ color: 'error.main' }} />
                )}
              </Box>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: 'bold', 
                  color: subscriberGrowth >= 0 ? 'success.main' : 'error.main',
                  mb: 1
                }}
              >
                {subscriberGrowth >= 0 ? '+' : ''}{channelService.formatNumber(subscriberGrowth)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {subscriberGrowthPercent >= 0 ? '+' : ''}{subscriberGrowthPercent.toFixed(2)}% from current
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">Current</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {channelService.formatNumber(currentSubscribers)}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="caption" color="text.secondary">Projected</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {channelService.formatNumber(lastPrediction.predicted_subscriber_count)}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper
              sx={{
                p: 3,
                bgcolor: themeMode === 'dark' ? 'rgba(96, 165, 250, 0.1)' : 'rgba(37, 99, 235, 0.05)',
                border: '1px solid',
                borderColor: themeMode === 'dark' ? 'rgba(96, 165, 250, 0.2)' : 'rgba(37, 99, 235, 0.1)',
                borderRadius: 2,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  View Count Growth
                </Typography>
                {viewGrowth >= 0 ? (
                  <TrendingUp sx={{ color: 'primary.main' }} />
                ) : (
                  <TrendingDown sx={{ color: 'error.main' }} />
                )}
              </Box>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: 'bold', 
                  color: viewGrowth >= 0 ? 'primary.main' : 'error.main',
                  mb: 1
                }}
              >
                {viewGrowth >= 0 ? '+' : ''}{channelService.formatNumber(viewGrowth)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {viewGrowthPercent >= 0 ? '+' : ''}{viewGrowthPercent.toFixed(2)}% from current
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">Current</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {channelService.formatNumber(currentViews)}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="caption" color="text.secondary">Projected</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {channelService.formatNumber(lastPrediction.predicted_view_count)}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>

        {/* Subscriber Growth Chart */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Subscriber Forecast
          </Typography>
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
                tickFormatter={(value) => channelService.formatNumber(value)}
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
        </Box>

        {/* View Count Growth Chart */}
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            View Count Forecast
          </Typography>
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
                tickFormatter={(value) => channelService.formatNumber(value)}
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
        </Box>
      </CardContent>
    </Card>
  );
};