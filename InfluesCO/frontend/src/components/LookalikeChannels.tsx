import React, { useState } from 'react';
import { Users, ChevronDown, ChevronUp, Youtube } from 'lucide-react';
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
  const [expanded, setExpanded] = useState(false);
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
          <Button
            variant="outline"
            size="sm"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? (
              <>
                Hide Details <ChevronUp className="w-4 h-4 ml-1" />
              </>
            ) : (
              <>
                Show Details <ChevronDown className="w-4 h-4 ml-1" />
              </>
            )}
          </Button>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Channels in Cluster {lookalikeData.cluster_id} with similar content and audience characteristics
        </p>

        {expanded && (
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
                      className={`p-4 transition-all ${onChannelClick ? 'cursor-pointer hover:-translate-y-1' : ''}`}
                      style={{
                        background: themeMode === 'dark' 
                          ? 'rgba(255, 255, 255, 0.05)' 
                          : 'rgba(0, 0, 0, 0.02)',
                        border: `1px solid ${channelService.getTierColor(tier)}20`,
                      }}
                      onClick={() => onChannelClick?.(channel.channel_id)}
                    >
                      <div className="flex items-center mb-3">
                        {channel.picture ? (
                          <img 
                            src={channel.picture} 
                            alt={channel.channel_name}
                            className="w-10 h-10 rounded-full mr-3"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full mr-3 bg-gray-700 flex items-center justify-center">
                            <Youtube className="w-5 h-5 text-white" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h5 className="font-semibold text-sm truncate">
                            {channel.channel_name}
                          </h5>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {channelService.formatNumber(channel.subscriber_count)} subscribers
                          </p>
                        </div>
                      </div>
                      
                      <p 
                        className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2"
                        style={{ 
                          overflow: 'hidden',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {channel.description}
                      </p>
                      
                      <Badge
                        style={{
                          backgroundColor: channelService.getTierColor(channel.tier),
                          color: 'white',
                          fontSize: '0.7rem',
                        }}
                      >
                        {channel.tier}
                      </Badge>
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
        )}

        {!expanded && (
          <div className="flex gap-2 flex-wrap">
            {lookalikeData.channels.slice(0, 5).map((channel) => (
              <div key={channel.channel_id}>
                {channel.picture ? (
                  <img
                    src={channel.picture}
                    alt={channel.channel_name}
                    title={channel.channel_name}
                    className={`w-8 h-8 rounded-full transition-transform ${onChannelClick ? 'cursor-pointer hover:scale-110' : ''}`}
                    onClick={() => onChannelClick?.(channel.channel_id)}
                  />
                ) : (
                  <div 
                    className={`w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center transition-transform ${onChannelClick ? 'cursor-pointer hover:scale-110' : ''}`}
                    title={channel.channel_name}
                    onClick={() => onChannelClick?.(channel.channel_id)}
                  >
                    <Youtube className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            ))}
            {lookalikeData.channels.length > 5 && (
              <div 
                className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold"
              >
                +{lookalikeData.channels.length - 5}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
