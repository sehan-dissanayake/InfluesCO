import React from 'react';
import { Box, Typography, Chip, Avatar, Card, CardContent, Grid } from '@mui/material';
import { YouTube } from '@mui/icons-material';
import type { ChannelBasicDetails } from '../services/channelService';
import { channelService } from '../services/channelService';

interface ChannelBasicInfoProps {
  channelData: ChannelBasicDetails;
  themeMode: string;
}

export const ChannelBasicInfo: React.FC<ChannelBasicInfoProps> = ({ channelData, themeMode }) => {
  const tierColor = channelService.getTierColor(channelData.tier);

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
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
          Channel Overview
        </Typography>
        
        {/* Channel Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <Avatar
            src={channelData.picture}
            sx={{
              width: 80,
              height: 80,
              mr: 3,
              border: '3px solid',
              borderColor: 'primary.main',
            }}
          >
            <YouTube />
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
              {channelData.channel_name}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
              {channelData.description.length > 100 
                ? channelData.description.substring(0, 100) + '...'
                : channelData.description}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip
                label={channelData.tier}
                sx={{
                  bgcolor: tierColor,
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '0.75rem',
                }}
              />
              <Chip
                label={`Cluster ${channelData.cluster_id}`}
                variant="outlined"
                size="small"
                sx={{ fontSize: '0.75rem' }}
              />
            </Box>
          </Box>
        </Box>

        {/* Statistics Grid */}
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Box sx={{ textAlign: 'center', p: 2 }}>
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                {channelService.formatNumber(channelData.subscriber_count)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Subscribers
              </Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Box sx={{ textAlign: 'center', p: 2 }}>
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                {channelService.formatNumber(channelData.total_view_count)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Views
              </Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Box sx={{ textAlign: 'center', p: 2 }}>
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                {channelData.video_count}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Videos
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Thumbnail Pictures */}
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, fontWeight: 600 }}>
            Channel Thumbnails
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {channelData.thumbnail_pictures.map((thumbnail, index) => (
              <Avatar
                key={index}
                src={thumbnail}
                sx={{
                  width: 50,
                  height: 50,
                  border: '2px solid',
                  borderColor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                }}
              />
            ))}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};