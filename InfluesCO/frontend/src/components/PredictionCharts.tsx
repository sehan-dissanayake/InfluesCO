import React from 'react';
import { Box, Typography, Card, CardContent, LinearProgress } from '@mui/material';
import { TrendingUp, TrendingDown, Timeline } from '@mui/icons-material';
import type { ChannelPredictions } from '../services/channelService';
import { channelService } from '../services/channelService';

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

        {/* Subscriber Growth */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Subscriber Growth
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {subscriberGrowth >= 0 ? (
                <TrendingUp sx={{ color: 'success.main', mr: 0.5 }} />
              ) : (
                <TrendingDown sx={{ color: 'error.main', mr: 0.5 }} />
              )}
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 'bold', 
                  color: subscriberGrowth >= 0 ? 'success.main' : 'error.main' 
                }}
              >
                {subscriberGrowth >= 0 ? '+' : ''}{channelService.formatNumber(subscriberGrowth)}
              </Typography>
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Current: {channelService.formatNumber(currentSubscribers)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Projected: {channelService.formatNumber(lastPrediction.predicted_subscriber_count)}
            </Typography>
          </Box>
          
          <LinearProgress
            variant="determinate"
            value={Math.abs(subscriberGrowthPercent) > 100 ? 100 : Math.abs(subscriberGrowthPercent)}
            sx={{
              height: 12,
              borderRadius: 6,
              bgcolor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
              '& .MuiLinearProgress-bar': {
                borderRadius: 6,
                bgcolor: subscriberGrowth >= 0 ? 'success.main' : 'error.main',
              }
            }}
          />
          
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            {subscriberGrowthPercent >= 0 ? '+' : ''}{subscriberGrowthPercent.toFixed(2)}% change expected
          </Typography>
        </Box>

        {/* View Growth */}
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              View Count Growth
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {viewGrowth >= 0 ? (
                <TrendingUp sx={{ color: 'primary.main', mr: 0.5 }} />
              ) : (
                <TrendingDown sx={{ color: 'error.main', mr: 0.5 }} />
              )}
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 'bold', 
                  color: viewGrowth >= 0 ? 'primary.main' : 'error.main' 
                }}
              >
                {viewGrowth >= 0 ? '+' : ''}{channelService.formatNumber(viewGrowth)}
              </Typography>
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Current: {channelService.formatNumber(currentViews)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Projected: {channelService.formatNumber(lastPrediction.predicted_view_count)}
            </Typography>
          </Box>
          
          <LinearProgress
            variant="determinate"
            value={Math.abs(viewGrowthPercent) > 100 ? 100 : Math.abs(viewGrowthPercent)}
            sx={{
              height: 12,
              borderRadius: 6,
              bgcolor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
              '& .MuiLinearProgress-bar': {
                borderRadius: 6,
                bgcolor: viewGrowth >= 0 ? 'primary.main' : 'error.main',
              }
            }}
          />
          
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            {viewGrowthPercent >= 0 ? '+' : ''}{viewGrowthPercent.toFixed(2)}% change expected
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};