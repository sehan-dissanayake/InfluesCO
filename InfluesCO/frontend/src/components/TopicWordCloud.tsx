import React from 'react';
import { Box, Typography, Chip } from '@mui/material';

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
    <Box sx={{ 
      p: 3, 
      border: '1px solid',
      borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
      borderRadius: 2,
      background: themeMode === 'dark'
        ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
        : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
    }}>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
        Topic Categories
      </Typography>
      
      {topics.length > 0 ? (
        <Box sx={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: 2, 
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 120,
        }}>
          {topics.map((topic, index) => (
            <Chip
              key={index}
              label={topic.name}
              component="a"
              href={topic.url}
              target="_blank"
              rel="noopener noreferrer"
              clickable
              sx={{
                fontSize: getRandomSize(),
                fontWeight: 600,
                bgcolor: getRandomColor(),
                color: 'white',
                padding: '8px 16px',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'scale(1.1)',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                },
                textDecoration: 'none',
              }}
            />
          ))}
        </Box>
      ) : (
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          minHeight: 120,
          color: 'text.secondary'
        }}>
          <Typography variant="body2">
            No topic categories available
          </Typography>
        </Box>
      )}
    </Box>
  );
};