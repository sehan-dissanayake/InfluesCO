import React, { useState } from 'react';
import { Users, Youtube } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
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
  const [showAll, setShowAll] = useState(false);
  
  const channelsByTier = lookalikeData.channels.reduce((acc, channel) => {
    if (!acc[channel.tier]) {
      acc[channel.tier] = [];
    }
    acc[channel.tier].push(channel);
    return acc;
  }, {} as Record<string, typeof lookalikeData.channels>);

  const tierOrder = ['Mega-Influencer', 'Macro-Influencer', 'Mid-Tier Influencer', 'Micro-Influencer', 'Nano-Influencer'];
  const sortedTiers = tierOrder.filter(tier => channelsByTier[tier] && channelsByTier[tier].length > 0);

  Object.keys(channelsByTier).forEach(tier => {
    channelsByTier[tier].sort((a, b) => b.subscriber_count - a.subscriber_count);
  });

  return (
    <Card
      className="rounded-2xl transition-all"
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
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Users className="w-5 h-5 mr-2 text-purple-600 dark:text-purple-400" />
            <h3 className="text-xl font-semibold">
              Lookalike Channels
            </h3>
            <Badge className="ml-3">
              {lookalikeData.total_channels} channels
            </Badge>
          </div>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          Channels in Cluster {lookalikeData.cluster_id} with similar content and audience characteristics
        </p>

        <div className="space-y-6">
          {sortedTiers.map((tier) => (
            <div key={tier}>
              <div className="flex items-center gap-2 mb-3">
                <h4 
                  className="text-lg font-semibold"
                  style={{ color: channelService.getTierColor(tier) }}
                >
                  {tier}
                </h4>
                <Badge 
                  style={{
                    backgroundColor: channelService.getTierColor(tier),
                    color: 'white',
                  }}
                >
                  {channelsByTier[tier].length} channels
                </Badge>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {(showAll ? channelsByTier[tier] : channelsByTier[tier].slice(0, 3)).map((channel) => (
                  <Card
                    key={channel.channel_id}
                    className={`p-5 transition-all hover:shadow-xl ${onChannelClick ? 'cursor-pointer hover:-translate-y-2' : ''}`}
                    style={{
                      background: themeMode === 'dark' 
                        ? 'rgba(255, 255, 255, 0.05)' 
                        : 'rgba(0, 0, 0, 0.02)',
                      border: `2px solid ${channelService.getTierColor(tier)}30`,
                    }}
                    onClick={() => onChannelClick?.(channel.channel_id)}
                  >
                    <div className="flex items-start gap-3 mb-4">
                      {channel.picture ? (
                        <img 
                          src={channel.picture} 
                          alt={channel.channel_name}
                          className="w-14 h-14 rounded-xl shadow-lg flex-shrink-0 object-cover"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-xl flex-shrink-0 bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg">
                          <Youtube className="w-7 h-7 text-white" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h5 className="font-bold text-base truncate mb-1">
                          {channel.channel_name}
                        </h5>
                        <p className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {channelService.formatNumber(channel.subscriber_count)} subscribers
                        </p>
                      </div>
                    </div>
                    
                    <p 
                      className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed"
                      style={{ 
                        overflow: 'hidden',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                      }}
                    >
                      {channel.description}
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          ))}

          {lookalikeData.channels.length > 6 && (
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700 text-center">
              <Button
                variant="outline"
                onClick={() => setShowAll(!showAll)}
                className="min-w-[150px]"
              >
                {showAll ? 'Show Less' : `Show All ${lookalikeData.total_channels} Channels`}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
