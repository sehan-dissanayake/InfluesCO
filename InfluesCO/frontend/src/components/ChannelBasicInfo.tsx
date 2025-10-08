import React from 'react';
import { Youtube } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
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
        <h3 className="text-xl font-semibold mb-4">
          Channel Overview
        </h3>
        
        {/* Channel Header */}
        <div className="flex items-center mb-6">
          <div className="w-20 h-20 mr-4 rounded-full border-3 border-blue-600 flex items-center justify-center overflow-hidden">
            {channelData.picture ? (
              <img src={channelData.picture} alt={channelData.channel_name} className="w-full h-full object-cover" />
            ) : (
              <Youtube className="w-10 h-10 text-blue-600" />
            )}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-semibold mb-2">
              {channelData.channel_name}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed">
              {channelData.description.length > 100 
                ? channelData.description.substring(0, 100) + '...'
                : channelData.description}
            </p>
            <div className="flex gap-2 flex-wrap">
              <Badge
                style={{
                  backgroundColor: tierColor,
                  color: 'white',
                }}
                className="font-semibold text-xs"
              >
                {channelData.tier}
              </Badge>
              <Badge variant="outline" className="text-xs">
                Cluster {channelData.cluster_id}
              </Badge>
            </div>
          </div>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="text-center p-4">
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {channelService.formatNumber(channelData.subscriber_count)}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Subscribers
            </p>
          </div>
          <div className="text-center p-4">
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">
              {channelService.formatNumber(channelData.total_view_count)}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Total Views
            </p>
          </div>
          <div className="text-center p-4">
            <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
              {channelData.video_count}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Videos
            </p>
          </div>
        </div>

        {/* Thumbnail Pictures */}
        <div className="mt-4">
          <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">
            Channel Thumbnails
          </p>
          <div className="flex gap-2 flex-wrap">
            {channelData.thumbnail_pictures.map((thumbnail, index) => (
              <div
                key={index}
                className="w-12 h-12 rounded-full border-2 overflow-hidden"
                style={{
                  borderColor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                }}
              >
                <img src={thumbnail} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};