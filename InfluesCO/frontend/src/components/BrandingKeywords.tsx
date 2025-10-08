import React from 'react';
import { Box, Typography, Chip } from '@mui/material';
import { Tag } from '@mui/icons-material';

interface BrandingKeywordsProps {
  keywords: string[];
  themeMode: string;
}

export const BrandingKeywords: React.FC<BrandingKeywordsProps> = ({ keywords, themeMode }) => {
  return (
    <Box sx={{ 
      p: 3, 
      border: '1px solid',
      borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
      borderRadius: 2,
      background: themeMode === 'dark'
        ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
        : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Tag sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Branding Keywords
        </Typography>
      </Box>
      
      {keywords.length > 0 ? (
        <Box sx={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: 1,
        }}>
          {keywords.map((keyword, index) => (
            <Chip
              key={index}
              label={keyword}
              variant="outlined"
              size="small"
              sx={{
                fontSize: '0.8rem',
                fontWeight: 500,
                borderColor: 'primary.main',
                color: 'primary.main',
                backgroundColor: themeMode === 'dark' 
                  ? 'rgba(91, 141, 239, 0.1)' 
                  : 'rgba(0, 98, 255, 0.05)',
                transition: 'all 0.2s ease',
                '&:hover': {
                  backgroundColor: themeMode === 'dark' 
                    ? 'rgba(91, 141, 239, 0.2)' 
                    : 'rgba(0, 98, 255, 0.1)',
                  transform: 'translateY(-1px)',
                },
              }}
            />
          ))}
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary">
          No branding keywords available
        </Typography>
      )}
    </Box>
  );
};