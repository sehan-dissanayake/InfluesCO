import React, { useState } from 'react';
import {
  BarChart3,
  Share,
  ThumbsUp,
  MessageCircle,
  Youtube,
  Instagram,
  Twitter,
  Play,
} from 'lucide-react';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export const AnalyzeChannel: React.FC = () => {
  const { theme: themeMode } = useThemeContext();
  const [channelUrl, setChannelUrl] = useState('');

  const handleAnalyze = () => {
    // TODO: Implement channel analysis logic
    console.log('Analyzing channel:', channelUrl);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background gradient */}
      <div 
        className="absolute top-[10%] right-[5%] w-[40%] h-[60%] pointer-events-none z-0"
        style={{
          background: themeMode === 'dark'
            ? 'radial-gradient(circle, rgba(91, 141, 239, 0.08) 0%, rgba(91, 141, 239, 0) 70%)'
            : 'radial-gradient(circle, rgba(0, 98, 255, 0.04) 0%, rgba(0, 98, 255, 0) 70%)',
        }}
      />

      <div className="container max-w-6xl mx-auto px-4 py-16 relative z-10">
        {/* Header Section */}
        <div className="mb-12 animate-fadeIn">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Analyze Channel
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-[600px] leading-relaxed">
            Get deep insights into influencer performance and audience demographics
          </p>
        </div>

        {/* Search Section */}
        <Card 
          className="mb-12 shadow-2xl animate-scaleIn"
          style={{
            background: themeMode === 'dark'
              ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
            border: themeMode === 'dark' 
              ? '1px solid rgba(91, 141, 239, 0.15)' 
              : '1px solid rgba(0, 98, 255, 0.08)',
          }}
        >
          <CardContent className="p-8 md:p-12">
            <h2 className="text-2xl font-semibold mb-8">
              Enter Channel URL or Username
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-8">
              <div className="md:col-span-9">
                <Input
                  placeholder="Enter YouTube, Instagram, or Twitter URL/username..."
                  value={channelUrl}
                  onChange={(e) => setChannelUrl(e.target.value)}
                  className="h-14 text-base rounded-xl transition-all duration-300 focus:ring-2"
                />
              </div>
              <div className="md:col-span-3">
                <Button
                  onClick={handleAnalyze}
                  className="w-full h-14 text-lg font-semibold rounded-xl gap-2 transition-all duration-300 hover:-translate-y-0.5"
                  style={{
                    background: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                  }}
                >
                  <BarChart3 className="w-5 h-5" />
                  Analyze
                </Button>
              </div>
            </div>

            <div className="flex flex-col items-center mb-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Supported Platforms
              </p>
            </div>

            <div className="flex gap-3 flex-wrap justify-center">
              <Badge 
                variant="outline" 
                className="gap-2 py-2 px-4 text-sm border-red-500 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
              >
                <Youtube className="w-4 h-4" />
                YouTube
              </Badge>
              <Badge 
                variant="outline" 
                className="gap-2 py-2 px-4 text-sm border-pink-500 text-pink-600 hover:bg-pink-50 dark:hover:bg-pink-950"
              >
                <Instagram className="w-4 h-4" />
                Instagram
              </Badge>
              <Badge 
                variant="outline" 
                className="gap-2 py-2 px-4 text-sm border-blue-500 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
              >
                <Twitter className="w-4 h-4" />
                Twitter
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Sample Analysis Results */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-3">
            Sample Analysis Report
          </h2>
          <p className="text-base text-gray-600 dark:text-gray-400">
            Here's an example of the comprehensive insights you'll receive
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          {/* Channel Overview */}
          <div className="lg:col-span-4">
            <Card
              className="h-full rounded-3xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
              style={{
                background: themeMode === 'dark'
                  ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                  : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
              }}
            >
              <CardContent className="p-8">
                <h3 className="text-xl font-semibold mb-6">
                  Channel Overview
                </h3>
                
                <div className="flex items-center gap-4 mb-8">
                  <div 
                    className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      background: 'linear-gradient(135deg, #FF4444 0%, #FF6666 100%)',
                    }}
                  >
                    <Youtube className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold">
                      Sample Channel
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      @samplechannel
                    </p>
                    <Badge 
                      className="text-xs"
                      style={{
                        backgroundColor: themeMode === 'dark' ? 'rgba(244, 67, 54, 0.2)' : 'rgba(244, 67, 54, 0.1)',
                        color: themeMode === 'dark' ? '#ff6666' : '#d32f2f',
                      }}
                    >
                      YouTube
                    </Badge>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Subscribers
                      </span>
                      <span className="text-sm font-semibold">
                        542K
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full"
                        style={{ width: '75%', backgroundColor: '#0062FF' }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Avg. Views
                      </span>
                      <span className="text-sm font-semibold">
                        125K
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full"
                        style={{ width: '60%', backgroundColor: '#4caf50' }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Engagement Rate
                      </span>
                      <span className="text-sm font-semibold">
                        4.2%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full"
                        style={{ width: '84%', backgroundColor: '#ff9800' }}
                      ></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Metrics */}
          <div className="lg:col-span-8">
            <Card
              className="h-full rounded-3xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
              style={{
                background: themeMode === 'dark'
                  ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                  : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
              }}
            >
              <CardContent className="p-8">
                <h3 className="text-xl font-semibold mb-8">
                  Performance Metrics
                </h3>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                  <div 
                    className="p-6 text-center rounded-2xl border"
                    style={{
                      background: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.1)' : 'rgba(0, 98, 255, 0.05)',
                      borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.2)' : 'rgba(0, 98, 255, 0.1)',
                    }}
                  >
                    <h4 className="text-3xl font-bold mb-2 text-blue-600">
                      2.1M
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Total Views
                    </p>
                  </div>
                  <div 
                    className="p-6 text-center rounded-2xl border"
                    style={{
                      background: themeMode === 'dark' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(76, 175, 80, 0.05)',
                      borderColor: themeMode === 'dark' ? 'rgba(76, 175, 80, 0.2)' : 'rgba(76, 175, 80, 0.1)',
                    }}
                  >
                    <h4 className="text-3xl font-bold mb-2 text-green-600">
                      87K
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Total Likes
                    </p>
                  </div>
                  <div 
                    className="p-6 text-center rounded-2xl border"
                    style={{
                      background: themeMode === 'dark' ? 'rgba(156, 39, 176, 0.1)' : 'rgba(156, 39, 176, 0.05)',
                      borderColor: themeMode === 'dark' ? 'rgba(156, 39, 176, 0.2)' : 'rgba(156, 39, 176, 0.1)',
                    }}
                  >
                    <h4 className="text-3xl font-bold mb-2 text-purple-600">
                      12K
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Total Shares
                    </p>
                  </div>
                  <div 
                    className="p-6 text-center rounded-2xl border"
                    style={{
                      background: themeMode === 'dark' ? 'rgba(255, 152, 0, 0.1)' : 'rgba(255, 152, 0, 0.05)',
                      borderColor: themeMode === 'dark' ? 'rgba(255, 152, 0, 0.2)' : 'rgba(255, 152, 0, 0.1)',
                    }}
                  >
                    <h4 className="text-3xl font-bold mb-2 text-orange-600">
                      +15%
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Growth Rate
                    </p>
                  </div>
                </div>

                <div className="border-t my-8"></div>

                <h4 className="text-lg font-semibold mb-6">
                  Audience Demographics
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-4">
                      Top Countries
                    </p>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center gap-4">
                        <span className="text-sm min-w-[100px]">United States</span>
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                              className="h-2 rounded-full bg-blue-600"
                              style={{ width: '45%' }}
                            ></div>
                          </div>
                          <span className="text-sm font-semibold min-w-[35px] text-right">45%</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center gap-4">
                        <span className="text-sm min-w-[100px]">United Kingdom</span>
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                              className="h-2 rounded-full bg-green-600"
                              style={{ width: '22%' }}
                            ></div>
                          </div>
                          <span className="text-sm font-semibold min-w-[35px] text-right">22%</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center gap-4">
                        <span className="text-sm min-w-[100px]">Canada</span>
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                              className="h-2 rounded-full bg-orange-600"
                              style={{ width: '18%' }}
                            ></div>
                          </div>
                          <span className="text-sm font-semibold min-w-[35px] text-right">18%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-4">
                      Age Groups
                    </p>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center gap-4">
                        <span className="text-sm min-w-[60px]">25-34</span>
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                              className="h-2 rounded-full bg-blue-600"
                              style={{ width: '38%' }}
                            ></div>
                          </div>
                          <span className="text-sm font-semibold min-w-[35px] text-right">38%</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center gap-4">
                        <span className="text-sm min-w-[60px]">18-24</span>
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                              className="h-2 rounded-full bg-green-600"
                              style={{ width: '29%' }}
                            ></div>
                          </div>
                          <span className="text-sm font-semibold min-w-[35px] text-right">29%</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center gap-4">
                        <span className="text-sm min-w-[60px]">35-44</span>
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                              className="h-2 rounded-full bg-orange-600"
                              style={{ width: '21%' }}
                            ></div>
                          </div>
                          <span className="text-sm font-semibold min-w-[35px] text-right">21%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Videos/Posts */}
        <div>
          <h2 className="text-2xl font-bold mb-8">
            Recent Content Performance
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2].map((item) => (
              <Card
                key={item}
                className="h-full rounded-3xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
                style={{
                  background: themeMode === 'dark'
                    ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                    : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                  borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
                }}
              >
                <CardContent className="p-6">
                  <div 
                    className="w-full h-24 mb-4 rounded-2xl flex items-center justify-center"
                    style={{
                      background: 'linear-gradient(135deg, #5B8DEF 0%, #9C27B0 100%)',
                    }}
                  >
                    <Play className="w-10 h-10 text-white" />
                  </div>
                  <h4 className="text-sm font-semibold mb-2 line-clamp-2">
                    Video Title {item}
                  </h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                    125K views • 2 days ago
                  </p>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1">
                      <ThumbsUp className="w-3.5 h-3.5 text-green-600" />
                      <span className="text-xs font-semibold text-green-600">
                        15K
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5 text-blue-600" />
                      <span className="text-xs font-semibold text-blue-600">
                        450
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Share className="w-3.5 h-3.5 text-purple-600" />
                      <span className="text-xs font-semibold text-purple-600">
                        250
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};