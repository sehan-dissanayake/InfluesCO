import React from 'react';
import { Badge } from './ui/badge';

interface TopicWordCloudProps {
  topics: Array<{ name: string; url: string }>;
  themeMode: string;
}

export const TopicWordCloud: React.FC<TopicWordCloudProps> = ({ topics, themeMode }) => {
  const colors = [
    '#0062FF', '#FF4A85', '#6366F1', '#00D895', '#FFAB2F', '#FF3D57', '#0CE0FF'
  ];

  const getRandomSize = () => {
    const sizes = ['1rem', '1.2rem', '1.4rem', '1.6rem', '1.8rem'];
    return sizes[Math.floor(Math.random() * sizes.length)];
  };

  const getRandomColor = () => {
    return colors[Math.floor(Math.random() * colors.length)];
  };

  return (
    <div 
      className="p-6 rounded-2xl border"
      style={{
        borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
        background: themeMode === 'dark'
          ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
          : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
      }}
    >
      <h3 className="text-xl font-semibold mb-4">
        Topic Categories
      </h3>
      
      {topics.length > 0 ? (
        <div className="flex flex-wrap gap-3 justify-center items-center min-h-[120px]">
          {topics.map((topic, index) => (
            <a
              key={index}
              href={topic.url}
              target="_blank"
              rel="noopener noreferrer"
              className="no-underline"
            >
              <Badge
                className="font-semibold px-4 py-2 transition-all hover:scale-110 cursor-pointer"
                style={{
                  fontSize: getRandomSize(),
                  backgroundColor: getRandomColor(),
                  color: 'white',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                }}
              >
                {topic.name}
              </Badge>
            </a>
          ))}
        </div>
      ) : (
        <div className="flex justify-center items-center min-h-[120px]">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            No topic categories available
          </p>
        </div>
      )}
    </div>
  );
};