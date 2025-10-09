import React from 'react';
import { Tag } from 'lucide-react';
import { Badge } from './ui/badge';

interface BrandingKeywordsProps {
  keywords: string[];
  themeMode: string;
}

export const BrandingKeywords: React.FC<BrandingKeywordsProps> = ({ keywords, themeMode }) => {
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
      <div className="flex items-center mb-4">
        <Tag className="w-5 h-5 mr-2 text-blue-600 dark:text-blue-400" />
        <h3 className="text-xl font-semibold">
          Branding Keywords
        </h3>
      </div>
      
      {keywords.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {keywords.map((keyword, index) => (
            <Badge
              key={index}
              variant="outline"
              className="text-sm font-medium transition-all hover:-translate-y-0.5"
              style={{
                borderColor: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                backgroundColor: themeMode === 'dark' 
                  ? 'rgba(91, 141, 239, 0.1)' 
                  : 'rgba(0, 98, 255, 0.05)',
              }}
            >
              {keyword}
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-600 dark:text-gray-400">
          No branding keywords available
        </p>
      )}
    </div>
  );
};