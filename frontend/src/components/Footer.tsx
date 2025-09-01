import React from 'react';
import { Box, Container, Typography, Link, IconButton, Divider } from '@mui/material';
import { Facebook, Twitter, LinkedIn, Instagram, Email, Phone, LocationOn } from '@mui/icons-material';
import { useThemeContext } from '../contexts/ThemeContext';

export const Footer: React.FC = () => {
  const { theme } = useThemeContext();
  return (
    <Box
      component="footer"
      sx={{
        background: theme === 'dark'
          ? 'linear-gradient(180deg, #121432 0%, #0A0C1B 100%)'
          : 'linear-gradient(180deg, #F0F4FF 0%, #E6EEFF 100%)',
        color: theme === 'dark' ? 'white' : 'text.primary',
        py: 8,
        mt: 'auto',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '1px',
          background: theme === 'dark'
            ? 'linear-gradient(90deg, rgba(91, 141, 239, 0), rgba(91, 141, 239, 0.5), rgba(91, 141, 239, 0))'
            : 'linear-gradient(90deg, rgba(0, 98, 255, 0), rgba(0, 98, 255, 0.3), rgba(0, 98, 255, 0))',
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          top: '50%',
          left: '0%',
          width: '80%',
          height: '400px',
          background: theme === 'dark'
            ? 'radial-gradient(circle, rgba(91, 141, 239, 0.05) 0%, rgba(91, 141, 239, 0) 70%)'
            : 'radial-gradient(circle, rgba(0, 98, 255, 0.03) 0%, rgba(0, 98, 255, 0) 70%)',
          transform: 'translate(-30%, -50%)',
          zIndex: 0,
          pointerEvents: 'none',
        }
      }}
    >
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Box sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: 6,
          mb: 6
        }}>
          {/* Company Info */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <img
                src="/images/influesco-logo.png"
                alt="InfluesCO"
                style={{
                  height: '42px',
                  marginRight: '10px',
                  objectFit: 'contain',
                  filter: theme === 'dark'
                    ? 'brightness(0) invert(1) drop-shadow(0 0 8px rgba(91, 141, 239, 0.6))'
                    : 'drop-shadow(0 0 8px rgba(0, 98, 255, 0.2))'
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
                variant="h5"
                color="primary"
                className="fallback-text"
                sx={{
                  display: 'none',
                  fontWeight: 'bold',
                  background: theme === 'dark'
                    ? 'linear-gradient(90deg, #5B8DEF 0%, #8DB5FF 100%)'
                    : 'linear-gradient(90deg, #0062FF 0%, #5B8DEF 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                InfluesCO
              </Typography>
            </Box>
            <Typography variant="body2" sx={{
              mb: 3,
              maxWidth: '280px',
              color: theme === 'dark' ? 'grey.300' : 'text.secondary',
              lineHeight: 1.7
            }}>
              Sri Lanka's premier platform for connecting brands with the perfect YouTube influencers. 
              Data-driven insights for successful marketing campaigns.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <IconButton
                size="small"
                sx={{
                  background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 98, 255, 0.05)',
                  color: theme === 'dark' ? 'white' : 'primary.main',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: theme === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 98, 255, 0.1)',
                    transform: 'translateY(-3px)',
                    boxShadow: theme === 'dark'
                      ? '0 4px 12px rgba(255, 255, 255, 0.2)'
                      : '0 4px 12px rgba(0, 98, 255, 0.15)',
                  }
                }}
              >
                <Facebook />
              </IconButton>
              <IconButton
                size="small"
                sx={{
                  background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 98, 255, 0.05)',
                  color: theme === 'dark' ? 'white' : 'primary.main',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: theme === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 98, 255, 0.1)',
                    transform: 'translateY(-3px)',
                    boxShadow: theme === 'dark'
                      ? '0 4px 12px rgba(255, 255, 255, 0.2)'
                      : '0 4px 12px rgba(0, 98, 255, 0.15)',
                  }
                }}
              >
                <Twitter />
              </IconButton>
              <IconButton
                size="small"
                sx={{
                  background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 98, 255, 0.05)',
                  color: theme === 'dark' ? 'white' : 'primary.main',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: theme === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 98, 255, 0.1)',
                    transform: 'translateY(-3px)',
                    boxShadow: theme === 'dark'
                      ? '0 4px 12px rgba(255, 255, 255, 0.2)'
                      : '0 4px 12px rgba(0, 98, 255, 0.15)',
                  }
                }}
              >
                <LinkedIn />
              </IconButton>
              <IconButton
                size="small"
                sx={{
                  background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 98, 255, 0.05)',
                  color: theme === 'dark' ? 'white' : 'primary.main',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: theme === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 98, 255, 0.1)',
                    transform: 'translateY(-3px)',
                    boxShadow: theme === 'dark'
                      ? '0 4px 12px rgba(255, 255, 255, 0.2)'
                      : '0 4px 12px rgba(0, 98, 255, 0.15)',
                  }
                }}
              >
                <Instagram />
              </IconButton>
            </Box>
          </Box>

          {/* Quick Links */}
          <Box>
            <Typography
              variant="h6"
              gutterBottom
              sx={{
                fontWeight: 600,
                position: 'relative',
                display: 'inline-block',
                mb: 3,
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: -8,
                  left: 0,
                  width: '40px',
                  height: '3px',
                  background: theme === 'dark'
                    ? 'linear-gradient(90deg, #5B8DEF, rgba(91, 141, 239, 0.3))'
                    : 'linear-gradient(90deg, #0062FF, rgba(0, 98, 255, 0.3))',
                  borderRadius: '2px',
                }
              }}
            >
              Quick Links
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Link
                href="/"
                color="inherit"
                underline="none"
                sx={{
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  '&:hover': {
                    color: theme === 'dark' ? 'primary.light' : 'primary.main',
                    transform: 'translateX(5px)',
                  },
                }}
              >
                Home
              </Link>
              <Link
                href="/brand/register"
                color="inherit"
                underline="none"
                sx={{
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  '&:hover': {
                    color: theme === 'dark' ? 'primary.light' : 'primary.main',
                    transform: 'translateX(5px)',
                  },
                }}
              >
                Get Started
              </Link>
              <Link
                href="/brand/login"
                color="inherit"
                underline="none"
                sx={{
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  '&:hover': {
                    color: theme === 'dark' ? 'primary.light' : 'primary.main',
                    transform: 'translateX(5px)',
                  },
                }}
              >
                Brand Login
              </Link>
              <Link
                href="/admin/login"
                color="inherit"
                underline="none"
                sx={{
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  '&:hover': {
                    color: theme === 'dark' ? 'primary.light' : 'primary.main',
                    transform: 'translateX(5px)',
                  },
                }}
              >
                Admin Portal
              </Link>
            </Box>
          </Box>

          {/* Services */}
          <Box>
            <Typography
              variant="h6"
              gutterBottom
              sx={{
                fontWeight: 600,
                position: 'relative',
                display: 'inline-block',
                mb: 3,
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: -8,
                  left: 0,
                  width: '40px',
                  height: '3px',
                  background: theme === 'dark'
                    ? 'linear-gradient(90deg, #5B8DEF, rgba(91, 141, 239, 0.3))'
                    : 'linear-gradient(90deg, #0062FF, rgba(0, 98, 255, 0.3))',
                  borderRadius: '2px',
                }
              }}
            >
              Services
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography
                variant="body2"
                sx={{
                  color: theme === 'dark' ? 'grey.300' : 'text.secondary',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  '&:hover': {
                    color: theme === 'dark' ? 'primary.light' : 'primary.main',
                    transform: 'translateX(5px)',
                  },
                }}
              >
                Influencer Discovery
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: theme === 'dark' ? 'grey.300' : 'text.secondary',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  '&:hover': {
                    color: theme === 'dark' ? 'primary.light' : 'primary.main',
                    transform: 'translateX(5px)',
                  },
                }}
              >
                Campaign Management
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: theme === 'dark' ? 'grey.300' : 'text.secondary',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  '&:hover': {
                    color: theme === 'dark' ? 'primary.light' : 'primary.main',
                    transform: 'translateX(5px)',
                  },
                }}
              >
                Analytics & Insights
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: theme === 'dark' ? 'grey.300' : 'text.secondary',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  '&:hover': {
                    color: theme === 'dark' ? 'primary.light' : 'primary.main',
                    transform: 'translateX(5px)',
                  },
                }}
              >
                Performance Tracking
              </Typography>
            </Box>
          </Box>

          {/* Contact Info */}
          <Box>
            <Typography
              variant="h6"
              gutterBottom
              sx={{
                fontWeight: 600,
                position: 'relative',
                display: 'inline-block',
                mb: 3,
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: -8,
                  left: 0,
                  width: '40px',
                  height: '3px',
                  background: theme === 'dark'
                    ? 'linear-gradient(90deg, #5B8DEF, rgba(91, 141, 239, 0.3))'
                    : 'linear-gradient(90deg, #0062FF, rgba(0, 98, 255, 0.3))',
                  borderRadius: '2px',
                }
              }}
            >
              Contact Us
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'translateX(5px)',
                    '& .MuiSvgIcon-root': {
                      color: theme === 'dark' ? 'primary.light' : 'primary.main',
                    },
                    '& .MuiTypography-root': {
                      color: theme === 'dark' ? 'primary.light' : 'primary.main',
                    }
                  },
                }}
              >
                <Email
                  fontSize="small"
                  sx={{
                    color: theme === 'dark' ? 'grey.300' : 'primary.main',
                    transition: 'all 0.2s ease',
                  }}
                />
                <Typography
                  variant="body2"
                  sx={{
                    color: theme === 'dark' ? 'grey.300' : 'text.secondary',
                    transition: 'all 0.2s ease',
                  }}
                >
                  hello@influesco.lk
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'translateX(5px)',
                    '& .MuiSvgIcon-root': {
                      color: theme === 'dark' ? 'primary.light' : 'primary.main',
                    },
                    '& .MuiTypography-root': {
                      color: theme === 'dark' ? 'primary.light' : 'primary.main',
                    }
                  },
                }}
              >
                <Phone
                  fontSize="small"
                  sx={{
                    color: theme === 'dark' ? 'grey.300' : 'primary.main',
                    transition: 'all 0.2s ease',
                  }}
                />
                <Typography
                  variant="body2"
                  sx={{
                    color: theme === 'dark' ? 'grey.300' : 'text.secondary',
                    transition: 'all 0.2s ease',
                  }}
                >
                  +94 11 234 5678
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'translateX(5px)',
                    '& .MuiSvgIcon-root': {
                      color: theme === 'dark' ? 'primary.light' : 'primary.main',
                    },
                    '& .MuiTypography-root': {
                      color: theme === 'dark' ? 'primary.light' : 'primary.main',
                    }
                  },
                }}
              >
                <LocationOn
                  fontSize="small"
                  sx={{
                    color: theme === 'dark' ? 'grey.300' : 'primary.main',
                    transition: 'all 0.2s ease',
                  }}
                />
                <Typography
                  variant="body2"
                  sx={{
                    color: theme === 'dark' ? 'grey.300' : 'text.secondary',
                    transition: 'all 0.2s ease',
                  }}
                >
                  Colombo, Sri Lanka
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        <Divider sx={{
          my: 4,
          bgcolor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(21, 23, 63, 0.1)',
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '100px',
            height: '1px',
            background: theme === 'dark'
              ? 'linear-gradient(90deg, rgba(91, 141, 239, 0), rgba(91, 141, 239, 0.8), rgba(91, 141, 239, 0))'
              : 'linear-gradient(90deg, rgba(0, 98, 255, 0), rgba(0, 98, 255, 0.5), rgba(0, 98, 255, 0))',
          }
        }} />
        
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 3,
            animation: 'fadeIn 0.8s ease-out',
          }}
        >
          <Typography
            variant="body2"
            sx={{
              color: theme === 'dark' ? 'grey.400' : 'text.secondary',
              fontWeight: 500
            }}
          >
            © 2025 <Box component="span" sx={{ color: theme === 'dark' ? 'primary.light' : 'primary.main' }}>InfluesCO</Box>. All rights reserved.
          </Typography>
          <Box sx={{ display: 'flex', gap: 4 }}>
            <Link
              href="/privacy"
              underline="none"
              variant="body2"
              sx={{
                color: theme === 'dark' ? 'grey.400' : 'text.secondary',
                transition: 'all 0.2s ease',
                '&:hover': {
                  color: theme === 'dark' ? 'primary.light' : 'primary.main',
                },
              }}
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              underline="none"
              variant="body2"
              sx={{
                color: theme === 'dark' ? 'grey.400' : 'text.secondary',
                transition: 'all 0.2s ease',
                '&:hover': {
                  color: theme === 'dark' ? 'primary.light' : 'primary.main',
                },
              }}
            >
              Terms of Service
            </Link>
            <Link
              href="/cookies"
              underline="none"
              variant="body2"
              sx={{
                color: theme === 'dark' ? 'grey.400' : 'text.secondary',
                transition: 'all 0.2s ease',
                '&:hover': {
                  color: theme === 'dark' ? 'primary.light' : 'primary.main',
                },
              }}
            >
              Cookie Policy
            </Link>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};
