import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  Avatar, 
  Chip, 
  Button, 
  Grid, 
  Collapse,
  Divider
} from '@mui/material';
import { 
  Group, 
  ExpandMore, 
  ExpandLess,
  YouTube
} from '@mui/icons-material';
import type { LookalikeChannelsResponse } from '../services/channelService';
import { channelService } from '../services/channelService';

interface LookalikeChannelsProps {
  lookalikeData: LookalikeChannelsResponse;
  themeMode: string;
  onChannelClick?: (channelId: string) => void;
}

export const LookalikeChannels: React.FC<LookalikeChannelsProps> = ({ 
  lookalikeData, 
  themeMode,
  onChannelClick 
}) => {
  const [expanded, setExpanded] = useState(false);
  const [showAll, setShowAll] = useState(false);
  
  // Group channels by tier
  const channelsByTier = lookalikeData.channels.reduce((acc, channel) => {
    if (!acc[channel.tier]) {
      acc[channel.tier] = [];
    }
    acc[channel.tier].push(channel);
    return acc;
  }, {} as Record<string, typeof lookalikeData.channels>);

  // Sort tiers by subscriber count (descending)
  const tierOrder = ['Mega-Influencer', 'Macro-Influencer', 'Mid-Tier Influencer', 'Micro-Influencer', 'Nano-Influencer'];
  const sortedTiers = tierOrder.filter(tier => channelsByTier[tier] && channelsByTier[tier].length > 0);

  // Sort channels within each tier by subscriber count
  Object.keys(channelsByTier).forEach(tier => {
    channelsByTier[tier].sort((a, b) => b.subscriber_count - a.subscriber_count);
  });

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
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Group sx={{ mr: 1, color: 'secondary.main' }} />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Lookalike Channels
            </Typography>
            <Chip 
              label={`${lookalikeData.total_channels} channels`}
              size="small"
              sx={{ ml: 2 }}
            />
          </Box>
          <Button
            variant="outlined"
            size="small"
            onClick={() => setExpanded(!expanded)}
            endIcon={expanded ? <ExpandLess /> : <ExpandMore />}
          >
            {expanded ? 'Hide' : 'Show'} Details
          </Button>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Channels in Cluster {lookalikeData.cluster_id} with similar content and audience characteristics
        </Typography>

        <Collapse in={expanded}>
          <Box>
            {/* Tier-wise channel display */}
            {sortedTiers.map((tier) => (
              <Box key={tier} sx={{ mb: 4 }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontWeight: 600, 
                    mb: 2,
                    color: channelService.getTierColor(tier),
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  {tier}
                  <Chip 
                    label={`${channelsByTier[tier].length} channels`}
                    size="small"
                    sx={{
                      bgcolor: channelService.getTierColor(tier),
                      color: 'white',
                      fontSize: '0.7rem',
                    }}
                  />
                </Typography>
                
                <Grid container spacing={2}>
                  {(showAll ? channelsByTier[tier] : channelsByTier[tier].slice(0, 3)).map((channel) => (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={channel.channel_id}>
                      <Card
                        elevation={1}
                        sx={{
                          p: 2,
                          cursor: onChannelClick ? 'pointer' : 'default',
                          transition: 'all 0.2s ease',
                          background: themeMode === 'dark' 
                            ? 'rgba(255, 255, 255, 0.05)' 
                            : 'rgba(0, 0, 0, 0.02)',
                          border: '1px solid',
                          borderColor: channelService.getTierColor(tier) + '20',
                          '&:hover': onChannelClick ? {
                            transform: 'translateY(-2px)',
                            boxShadow: 2,
                            borderColor: channelService.getTierColor(tier) + '40',
                          } : {},
                        }}
                        onClick={() => onChannelClick?.(channel.channel_id)}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <Avatar
                            src={channel.picture}
                            sx={{ width: 40, height: 40, mr: 2 }}
                          >
                            <YouTube />
                          </Avatar>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography 
                              variant="subtitle2" 
                              sx={{ 
                                fontWeight: 600, 
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {channel.channel_name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {channelService.formatNumber(channel.subscriber_count)} subscribers
                            </Typography>
                          </Box>
                        </Box>
                        
                        <Typography 
                          variant="body2" 
                          color="text.secondary" 
                          sx={{ 
                            mb: 2,
                            overflow: 'hidden',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            lineHeight: 1.4,
                          }}
                        >
                          {channel.description}
                        </Typography>
                        
                        <Chip
                          label={channel.tier}
                          size="small"
                          sx={{
                            bgcolor: channelService.getTierColor(channel.tier),
                            color: 'white',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                          }}
                        />
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            ))}

            {lookalikeData.channels.length > 6 && (
              <>
                <Divider sx={{ my: 3 }} />
                <Box sx={{ textAlign: 'center' }}>
                  <Button
                    variant="outlined"
                    onClick={() => setShowAll(!showAll)}
                    sx={{ minWidth: 150 }}
                  >
                    {showAll ? 'Show Less' : `Show All ${lookalikeData.total_channels} Channels`}
                  </Button>
                </Box>
              </>
            )}
          </Box>
        </Collapse>

        {!expanded && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {lookalikeData.channels.slice(0, 5).map((channel) => (
              <Avatar
                key={channel.channel_id}
                src={channel.picture}
                sx={{ 
                  width: 32, 
                  height: 32,
                  cursor: onChannelClick ? 'pointer' : 'default',
                  transition: 'transform 0.2s ease',
                  '&:hover': onChannelClick ? {
                    transform: 'scale(1.1)',
                  } : {},
                }}
                onClick={() => onChannelClick?.(channel.channel_id)}
                title={channel.channel_name}
              />
            ))}
            {lookalikeData.channels.length > 5 && (
              <Avatar
                sx={{ 
                  width: 32, 
                  height: 32,
                  bgcolor: 'primary.main',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                }}
              >
                +{lookalikeData.channels.length - 5}
              </Avatar>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};