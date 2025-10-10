import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye,
  Users,
  Hash,
  RefreshCw,
  ArrowRight,
  Star,
  BarChart3,
  Loader2,
  Heart,
  CheckCircle,
} from 'lucide-react';
import { useThemeContext } from '../../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

type Item = {
  channel_id: string;
  title: string;
  description: string;
  similarity: number;
  subscriber_count: number;
  view_count: number;
  topics?: string[];
  tags?: string[];
  thumbnail_url?: string;
};

interface ResultsStepProps {
  items: Item[];
  expandedItems: Set<string>;
  savedInfluencers: Set<string>;
  savingInfluencer: string | null;
  autoSaving: boolean;
  lastSavedSearchId: string | null;
  onToggleExpanded: (channelId: string) => void;
  onSaveInfluencer: (item: Item) => void;
  onRemoveInfluencer: (item: Item) => void;
  onChannelAnalysis: (channelId: string) => void;
  onResetSearch: () => void;
}

export const ResultsStep: React.FC<ResultsStepProps> = ({
  items,
  expandedItems,
  savedInfluencers,
  savingInfluencer,
  autoSaving,
  lastSavedSearchId,
  onToggleExpanded,
  onSaveInfluencer,
  onRemoveInfluencer,
  onChannelAnalysis,
  onResetSearch,
}) => {
  const { theme: themeMode } = useThemeContext();

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -40 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2">
              Recommended Influencers
            </h2>
            <p className="text-lg text-muted-foreground">
              {items.length} perfect matches found for your brand
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Badge
              variant="outline"
              className="text-sm"
              style={{
                borderColor: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
              }}
            >
              Sorted by relevance
            </Badge>
            
            {autoSaving ? (
              <Badge
                variant="outline"
                className="text-sm"
                style={{
                  borderColor: themeMode === 'dark' ? '#10B981' : '#059669',
                  color: themeMode === 'dark' ? '#10B981' : '#059669',
                }}
              >
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                Auto-saving...
              </Badge>
            ) : lastSavedSearchId ? (
              <Badge
                variant="outline"
                className="text-sm"
                style={{
                  borderColor: themeMode === 'dark' ? '#10B981' : '#059669',
                  color: themeMode === 'dark' ? '#10B981' : '#059669',
                }}
              >
                <CheckCircle className="w-3 h-3 mr-1" />
                Auto-saved
              </Badge>
            ) : null}
          </div>
        </div>

        <Button
          variant="outline"
          onClick={onResetSearch}
          className="mb-6"
          style={{
            borderColor: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
            color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
          }}
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          New Search
        </Button>
      </div>

      {/* Results List */}
      <div className="space-y-4">
        {items.map((item, index) => {
          const isTopThree = index < 3;
          const isExpanded = expandedItems.has(item.channel_id);
          return (
            <motion.div
              key={item.channel_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card
                className={`transition-all duration-300 hover:-translate-y-1 ${
                  isTopThree ? 'ring-2 ring-yellow-400/50 shadow-lg' : ''
                }`}
                style={{
                  background: themeMode === 'dark'
                    ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                    : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                  borderColor: isTopThree 
                    ? 'rgba(255, 193, 7, 0.3)'
                    : themeMode === 'dark'
                  ? 'rgba(91, 141, 239, 0.15)'
                  : 'rgba(0, 98, 255, 0.08)',
                  boxShadow: isTopThree
                    ? themeMode === 'dark'
                      ? '0 8px 25px rgba(255, 193, 7, 0.2)'
                      : '0 8px 25px rgba(255, 193, 7, 0.15)'
                    : themeMode === 'dark'
                  ? '0 4px 6px rgba(0, 0, 0, 0.3)'
                  : '0 2px 4px rgba(0, 0, 0, 0.1)',
                }}
              >
                <CardContent className="p-6">
                  {/* Main Content - Always Visible */}
                  <div className="flex items-center gap-4">
                    {/* Channel Thumbnail */}
                    <div className="flex-shrink-0">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-muted">
                        <img 
                          src={item.thumbnail_url || `https://yt3.ggpht.com/ytc/${item.channel_id}=s176-c-k-c0x00ffffff-no-rj`}
                          alt={item.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = `https://yt3.ggpht.com/ytc/${item.channel_id}=s88-c-k-c0x00ffffff-no-rj`;
                          }}
                        />
                      </div>
                    </div>

                    {/* Channel Name & Basic Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-foreground truncate">
                          {item.title || 'Untitled Channel'}
                        </h3>
                        {isTopThree && (
                          <Badge className="bg-yellow-500 text-white font-bold px-2 py-1 text-xs">
                            <Star className="w-3 h-3 mr-1" />
                            Top {index + 1}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge className="font-semibold bg-green-500 text-white px-2 py-1 text-xs">
                          {(item.similarity * 100).toFixed(1)}% match
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          #{index + 1} Match
                        </span>
                      </div>
                    </div>

                    {/* Statistics */}
                    <div className="flex gap-6">
                      <div className="text-center">
                        <div className="flex items-center gap-2 mb-1">
                          <Users className="w-4 h-4 text-blue-500" />
                          <p className="text-lg font-bold text-foreground">
                            {Math.round(Math.exp(item.subscriber_count)).toLocaleString()}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground">Subscribers</p>
                      </div>
                      <div className="text-center">
                        <div className="flex items-center gap-2 mb-1">
                          <Eye className="w-4 h-4 text-purple-500" />
                          <p className="text-lg font-bold text-foreground">
                            {Math.round(Math.exp(item.view_count)).toLocaleString()}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground">Views</p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleExpanded(item.channel_id);
                        }}
                        className="flex items-center gap-2"
                      >
                        <ArrowRight 
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isExpanded ? 'rotate-90' : ''
                          }`} 
                        />
                        {isExpanded ? 'Less' : 'More'}
                      </Button>
                      
                      {/* Save/Unsave Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          const isSaved = savedInfluencers.has(item.channel_id);
                          if (isSaved) {
                            onRemoveInfluencer(item);
                          } else {
                            onSaveInfluencer(item);
                          }
                        }}
                        disabled={savingInfluencer === item.channel_id}
                        className={`flex items-center gap-2 ${
                          savedInfluencers.has(item.channel_id)
                            ? 'text-red-500 border-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
                            : 'text-green-500 border-green-500 hover:bg-green-50 dark:hover:bg-green-900/20'
                        }`}
                      >
                        {savingInfluencer === item.channel_id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Heart 
                            className={`w-4 h-4 ${
                              savedInfluencers.has(item.channel_id) ? 'fill-current' : ''
                            }`} 
                          />
                        )}
                        {savedInfluencers.has(item.channel_id) ? 'Saved' : 'Save'}
                      </Button>
                      
                      <Button
                        size="sm"
                        onClick={() => onChannelAnalysis(item.channel_id)}
                        className="flex items-center gap-2"
                      >
                        <BarChart3 className="w-4 h-4" />
                        Analyze
                      </Button>
                    </div>
                  </div>

                  {/* Expanded Content */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-6 pt-6 border-t border-border/50">
                          {/* Description */}
                          <div className="mb-6">
                            <h4 className="text-sm font-semibold text-foreground mb-3">Description</h4>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              {item.description || 'No description available'}
                            </p>
                          </div>

                          {/* Topics */}
                          {item.topics && item.topics.length > 0 && (
                            <div className="mb-6">
                              <h4 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
                                <Hash className="w-4 h-4" />
                                Topics
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {item.topics.map((topic) => (
                                  <Badge
                                    key={topic}
                                    variant="outline"
                                    className="text-xs px-2 py-1"
                                    style={{
                                      borderColor: themeMode === 'dark'
                                        ? '#5B8DEF'
                                        : '#0062FF',
                                      color: themeMode === 'dark'
                                        ? '#5B8DEF'
                                        : '#0062FF',
                                    }}
                                  >
                                    {topic}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Tags */}
                          {item.tags && item.tags.length > 0 && (
                            <div>
                              <h4 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
                                <Hash className="w-4 h-4" />
                                Tags
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {item.tags.map((tag) => (
                                  <Badge
                                    key={tag}
                                    variant="secondary"
                                    className="text-xs px-2 py-1"
                                  >
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};
