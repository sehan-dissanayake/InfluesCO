import React from 'react';
import { Box, Container, Typography, Link, IconButton, Divider } from '@mui/material';
import { Facebook, Twitter, LinkedIn, Instagram, Email, Phone, LocationOn } from '@mui/icons-material';

export const Footer: React.FC = () => {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'grey.900',
        color: 'white',
        py: 6,
        mt: 'auto',
      }}
    >
      <Container maxWidth="lg">
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: 4
        }}>
          {/* Company Info */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <img
                src="/images/influesco-logo.png"
                alt="InfluesCO"
                style={{
                  height: '32px',
                  marginRight: '8px',
                  objectFit: 'contain',
                  filter: 'brightness(0) invert(1)' // Makes logo white for dark footer
                }}
                onError={(e) => {
                  // Fallback to text if logo fails to load
                  e.currentTarget.style.display = 'none';
                  const textElement = e.currentTarget.parentElement?.querySelector('.fallback-text') as HTMLElement;
                  if (textElement) {
                    textElement.style.display = 'block';
                  }
                }}
              />
              <Typography 
                variant="h6" 
                color="primary" 
                className="fallback-text"
                sx={{ display: 'none', fontWeight: 'bold' }}
              >
                InfluesCO
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Sri Lanka's premier platform for connecting brands with the perfect YouTube influencers. 
              Data-driven insights for successful marketing campaigns.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton color="inherit" size="small">
                <Facebook />
              </IconButton>
              <IconButton color="inherit" size="small">
                <Twitter />
              </IconButton>
              <IconButton color="inherit" size="small">
                <LinkedIn />
              </IconButton>
              <IconButton color="inherit" size="small">
                <Instagram />
              </IconButton>
            </Box>
          </Box>

          {/* Quick Links */}
          <Box>
            <Typography variant="h6" gutterBottom>
              Quick Links
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Link href="/" color="inherit" underline="hover">
                Home
              </Link>
              <Link href="/brand/register" color="inherit" underline="hover">
                Get Started
              </Link>
              <Link href="/brand/login" color="inherit" underline="hover">
                Brand Login
              </Link>
              <Link href="/admin/login" color="inherit" underline="hover">
                Admin Portal
              </Link>
            </Box>
          </Box>

          {/* Services */}
          <Box>
            <Typography variant="h6" gutterBottom>
              Services
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant="body2" color="grey.400">
                Influencer Discovery
              </Typography>
              <Typography variant="body2" color="grey.400">
                Campaign Management
              </Typography>
              <Typography variant="body2" color="grey.400">
                Analytics & Insights
              </Typography>
              <Typography variant="body2" color="grey.400">
                Performance Tracking
              </Typography>
            </Box>
          </Box>

          {/* Contact Info */}
          <Box>
            <Typography variant="h6" gutterBottom>
              Contact Us
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Email fontSize="small" />
                <Typography variant="body2">
                  hello@influesco.lk
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Phone fontSize="small" />
                <Typography variant="body2">
                  +94 11 234 5678
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationOn fontSize="small" />
                <Typography variant="body2">
                  Colombo, Sri Lanka
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ my: 4, bgcolor: 'grey.700' }} />
        
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2
          }}
        >
          <Typography variant="body2" color="grey.400">
            © 2025 InfluesCO. All rights reserved.
          </Typography>
          <Box sx={{ display: 'flex', gap: 3 }}>
            <Link href="/privacy" color="grey.400" underline="hover" variant="body2">
              Privacy Policy
            </Link>
            <Link href="/terms" color="grey.400" underline="hover" variant="body2">
              Terms of Service
            </Link>
            <Link href="/cookies" color="grey.400" underline="hover" variant="body2">
              Cookie Policy
            </Link>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};
