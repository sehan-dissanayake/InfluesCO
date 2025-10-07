import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Drawer,
  List,
  ListItem,
  ListItemText,
  useTheme,
  useMediaQuery,
  Container,
  Chip,
  Divider,
  Badge,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  Person,
  ExitToApp,
  AdminPanelSettings,
  Brightness4,
  Brightness7,
  Email,
  Search,
  Analytics,
  Payment,
  Home,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useThemeContext();
  const navigate = useNavigate();
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
    navigate('/');
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const menuItems = user ? [
    ...(user.role === 'brand' ? [
      { text: 'Home', icon: <Home />, onClick: () => navigate('/brand/dashboard') },
      { text: 'Search Influencer', icon: <Search />, onClick: () => navigate('/brand/search-influencer') },
      { text: 'Analyze Channel', icon: <Analytics />, onClick: () => navigate('/brand/analyze-channel') },
      { text: 'My Plan', icon: <Payment />, onClick: () => navigate('/brand/my-plan') },
      { text: 'Profile', icon: <Person />, onClick: () => navigate('/profile') },
    ] : [
      { text: 'Profile', icon: <Person />, onClick: () => navigate('/profile') },
      ...(user.role === 'admin' ? [{ text: 'Admin Panel', icon: <AdminPanelSettings />, onClick: () => navigate('/admin/dashboard') }] : []),
    ]),
    { text: 'Logout', icon: <ExitToApp />, onClick: handleLogout },
  ] : [
    { text: 'Brand Login', onClick: () => navigate('/brand/login'), icon: <Email /> },
  ];

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: theme === 'dark'
            ? 'linear-gradient(135deg, rgba(15,15,30,0.95) 0%, rgba(25,25,45,0.9) 100%)'
            : 'linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(248,251,255,0.95) 100%)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          borderBottom: theme === 'dark' 
            ? '1px solid rgba(255,255,255,0.1)' 
            : '1px solid rgba(0,0,0,0.08)',
          boxShadow: theme === 'dark'
            ? '0 8px 32px rgba(0,0,0,0.2), 0 2px 8px rgba(0,0,0,0.1)'
            : '0 8px 32px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.03)',
          color: 'text.primary',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Container maxWidth="xl">
          <Toolbar 
            sx={{ 
              py: 1,
              px: { xs: 2, sm: 3 },
              minHeight: '60px !important',
            }}
          >
            {/* Premium Logo Section */}
            <Box
              component={Link}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
                color: 'inherit',
                mr: { xs: 'auto', md: 6 },
                flexShrink: 0,
                position: 'relative',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  transform: 'translateY(-2px)',
                }
              }}
            >
              <img
                src="/images/influesco-logo.png"
                alt="InfluesCO"
                style={{
                  height: '32px',
                  objectFit: 'contain',
                  filter: theme === 'dark' 
                    ? 'drop-shadow(0 0 16px rgba(91, 141, 239, 0.5))' 
                    : 'drop-shadow(0 0 12px rgba(0, 98, 255, 0.2))'
                }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const textElement = e.currentTarget.nextElementSibling as HTMLElement;
                  if (textElement) {
                    textElement.style.display = 'block';
                  }
                }}
              />
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  fontSize: '1.8rem',
                  display: 'none',
                  background: theme === 'dark'
                    ? 'linear-gradient(135deg, #8BB5FF 0%, #5B8DEF 50%, #0062FF 100%)'
                    : 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 50%, #8BB5FF 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  letterSpacing: '-1px',
                }}
              >
                InfluesCO
              </Typography>
            </Box>

            {/* Desktop Navigation */}
            {!isMobile && (
              <>
                {/* Premium Navigation Links */}
                {user?.role === 'brand' ? (
                  <Box sx={{
                    flexGrow: 1,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: 0,
                  }}>
                    {[
                      { text: 'Dashboard', icon: <Home />, path: '/brand/dashboard' },
                      { text: 'Search', icon: <Search />, path: '/brand/search-influencer' },
                      { text: 'Analytics', icon: <Analytics />, path: '/brand/analyze-channel' },
                      { text: 'Billing', icon: <Payment />, path: '/brand/my-plan' },
                    ].map((item, index) => (
                      <Button
                        key={index}
                        component={Link}
                        to={item.path}
                        startIcon={item.icon}
                        sx={{
                          textTransform: 'none',
                          borderRadius: '0',
                          px: 3,
                          py: 1.5,
                          mx: 0.5,
                          minWidth: 'auto',
                          fontWeight: 600,
                          fontSize: '0.9rem',
                          color: 'text.primary',
                          position: 'relative',
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          background: 'none !important',
                          border: 'none !important',
                          boxShadow: 'none !important',
                          '&::after': {
                            content: '""',
                            position: 'absolute',
                            bottom: '0',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: '0%',
                            height: '2px',
                            background: theme === 'dark' 
                              ? 'linear-gradient(90deg, rgba(139,181,255,0.8) 0%, #5B8DEF 50%, rgba(139,181,255,0.8) 100%)'
                              : 'linear-gradient(90deg, rgba(0,98,255,0.6) 0%, #0062FF 50%, rgba(0,98,255,0.6) 100%)',
                            borderRadius: '2px',
                            transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          },
                          '&:hover': {
                            color: 'primary.main',
                            background: 'none !important',
                            boxShadow: 'none !important',
                            transform: 'translateY(-2px)',
                            '& .MuiSvgIcon-root': {
                              transform: 'scale(1.15)',
                              color: 'primary.main',
                            },
                            '&::after': {
                              width: '60%',
                            }
                          },
                          '&:focus': {
                            background: 'none !important',
                            boxShadow: 'none !important',
                          },
                          '&:active': {
                            background: 'none !important',
                            boxShadow: 'none !important',
                          },
                          '& .MuiSvgIcon-root': {
                            transition: 'transform 0.3s ease',
                            fontSize: '1.1rem',
                          },
                          '& .MuiButton-startIcon': {
                            marginRight: '8px',
                          }
                        }}
                      >
                        {item.text}
                      </Button>
                    ))}
                  </Box>
                ) : (
                  <Box sx={{ flexGrow: 1 }} />
                )}
                
                {/* Premium User Actions */}
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                  flexShrink: 0
                }}>
                  {user ? (
                    <>
                      {/* Welcome Text */}
                      <Typography
                        variant="body1"
                        sx={{
                          color: 'text.secondary',
                          mr: 1,
                          display: { xs: 'none', lg: 'flex' },
                          alignItems: 'center',
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          background: theme === 'dark'
                            ? 'linear-gradient(135deg, #A9B5E0 0%, #FFFFFF 100%)'
                            : 'linear-gradient(135deg, #5D6785 0%, #15173F 100%)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                        }}
                      >
                        Welcome, {user.full_name}
                      </Typography>

                      {/* Theme Toggle */}
                      <IconButton
                        size="large"
                        onClick={toggleTheme}
                        sx={{
                          background: theme === 'dark'
                            ? 'linear-gradient(135deg, rgba(139,181,255,0.1) 0%, rgba(91,141,239,0.15) 100%)'
                            : 'linear-gradient(135deg, rgba(0,98,255,0.06) 0%, rgba(91,141,239,0.1) 100%)',
                          backdropFilter: 'blur(10px)',
                          border: '2px solid',
                          borderColor: theme === 'dark' 
                            ? 'rgba(139,181,255,0.25)' 
                            : 'rgba(0,98,255,0.2)',
                          borderRadius: '14px',
                          color: 'text.secondary',
                          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                          '&:hover': {
                            color: 'primary.main',
                            transform: 'translateY(-2px)',
                            borderColor: 'primary.main',
                            boxShadow: theme === 'dark'
                              ? '0 12px 35px rgba(91,141,239,0.25)'
                              : '0 12px 35px rgba(0,98,255,0.2)',
                          }
                        }}
                      >
                        {theme === 'dark' ? <Brightness7 /> : <Brightness4 />}
                      </IconButton>

                      {/* Premium Profile Avatar */}
                      <IconButton
                        size="large"
                        onClick={handleProfileMenuOpen}
                        sx={{
                          p: 0,
                          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                          }
                        }}
                      >
                        <Avatar sx={{
                          background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                          width: 50,
                          height: 50,
                          fontWeight: 800,
                          fontSize: '1.3rem',
                          boxShadow: theme === 'dark'
                            ? '0 12px 35px rgba(91,141,239,0.4)'
                            : '0 12px 35px rgba(0,98,255,0.3)',
                          border: '3px solid',
                          borderColor: theme === 'dark' 
                            ? 'rgba(255,255,255,0.15)' 
                            : 'rgba(255,255,255,0.9)',
                        }}>
                          {user.full_name.charAt(0).toUpperCase()}
                        </Avatar>
                      </IconButton>
                    </>
                  ) : (
                    <>
                      {/* Theme Toggle for Guests */}
                      <IconButton
                        size="large"
                        onClick={toggleTheme}
                        sx={{
                          background: theme === 'dark'
                            ? 'linear-gradient(135deg, rgba(139,181,255,0.1) 0%, rgba(91,141,239,0.15) 100%)'
                            : 'linear-gradient(135deg, rgba(0,98,255,0.06) 0%, rgba(91,141,239,0.1) 100%)',
                          backdropFilter: 'blur(10px)',
                          border: '2px solid',
                          borderColor: theme === 'dark' 
                            ? 'rgba(139,181,255,0.25)' 
                            : 'rgba(0,98,255,0.2)',
                          borderRadius: '14px',
                          color: 'text.secondary',
                          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                          '&:hover': {
                            color: 'primary.main',
                            transform: 'translateY(-2px)',
                            borderColor: 'primary.main',
                          }
                        }}
                      >
                        {theme === 'dark' ? <Brightness7 /> : <Brightness4 />}
                      </IconButton>

                      {/* Premium Login Buttons */}
                      <Button
                        variant="outlined"
                        component={Link}
                        to="/brand/login"
                        sx={{
                          textTransform: 'none',
                          borderRadius: '14px',
                          px: 3.5,
                          py: 1.5,
                          fontWeight: 600,
                          fontSize: '0.9rem',
                          position: 'relative',
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          background: 'transparent',
                          border: '2px solid',
                          borderColor: theme === 'dark' 
                            ? 'rgba(139,181,255,0.4)' 
                            : 'rgba(0,98,255,0.3)',
                          color: theme === 'dark' ? '#8BB5FF' : '#0062FF',
                          backdropFilter: 'blur(10px)',
                          '&:hover': {
                            background: theme === 'dark'
                              ? 'rgba(139,181,255,0.08)'
                              : 'rgba(0,98,255,0.05)',
                            borderColor: theme === 'dark' 
                              ? 'rgba(139,181,255,0.6)' 
                              : 'rgba(0,98,255,0.5)',
                            transform: 'translateY(-2px)',
                            boxShadow: theme === 'dark'
                              ? '0 8px 25px rgba(139,181,255,0.15)'
                              : '0 8px 25px rgba(0,98,255,0.1)',
                          },
                          '&:focus': {
                            boxShadow: theme === 'dark'
                              ? '0 0 0 3px rgba(139,181,255,0.2)'
                              : '0 0 0 3px rgba(0,98,255,0.2)',
                          },
                        }}
                      >
                        Sign In
                      </Button>

                      {/* Premium CTA Button */}
                      <Button
                        variant="contained"
                        component={Link}
                        to="/brand/register"
                        sx={{
                          textTransform: 'none',
                          borderRadius: '16px',
                          px: 4,
                          py: 1.8,
                          fontWeight: 800,
                          fontSize: '0.95rem',
                          letterSpacing: '0.5px',
                          boxShadow: '0 12px 35px rgba(0, 98, 255, 0.3)',
                          background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                          border: '2px solid transparent',
                          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                          '&:hover': {
                            transform: 'translateY(-3px)',
                            boxShadow: '0 20px 50px rgba(0, 98, 255, 0.4)',
                            background: 'linear-gradient(135deg, #0052D4 0%, #4F7BD9 100%)',
                            borderColor: 'rgba(255,255,255,0.2)',
                          }
                        }}
                      >
                        Get Started
                      </Button>
                    </>
                  )}
                </Box>
              </>
            )}

            {/* Mobile Menu Button */}
            {isMobile && (
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{
                  background: theme === 'dark'
                    ? 'linear-gradient(135deg, rgba(139,181,255,0.1) 0%, rgba(91,141,239,0.15) 100%)'
                    : 'linear-gradient(135deg, rgba(0,98,255,0.06) 0%, rgba(91,141,239,0.1) 100%)',
                  backdropFilter: 'blur(10px)',
                  border: '2px solid',
                  borderColor: theme === 'dark' 
                    ? 'rgba(139,181,255,0.25)' 
                    : 'rgba(0,98,255,0.2)',
                  borderRadius: '14px',
                  p: 1.5,
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'scale(1.05)',
                    borderColor: 'primary.main',
                  }
                }}
              >
                <MenuIcon />
              </IconButton>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      {/* Premium Profile Menu */}
      <Menu
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        keepMounted
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            mt: 2,
            minWidth: 280,
            borderRadius: '20px',
            overflow: 'hidden',
            background: theme === 'dark'
              ? 'linear-gradient(145deg, rgba(15,15,30,0.95) 0%, rgba(25,25,45,0.9) 100%)'
              : 'linear-gradient(145deg, rgba(255,255,255,0.98) 0%, rgba(248,251,255,0.95) 100%)',
            backdropFilter: 'blur(20px)',
            boxShadow: theme === 'dark'
              ? '0 25px 80px rgba(0,0,0,0.4), 0 10px 30px rgba(0,0,0,0.3)'
              : '0 25px 80px rgba(0,0,0,0.1), 0 10px 30px rgba(0,0,0,0.06)',
            border: '2px solid',
            borderColor: theme === 'dark' 
              ? 'rgba(255,255,255,0.1)' 
              : 'rgba(0,0,0,0.08)',
          },
        }}
      >
        {/* Premium Profile Header */}
        <Box sx={{ p: 4, pb: 3, borderBottom: '2px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
            <Avatar sx={{
              background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
              width: 60,
              height: 60,
              fontWeight: 800,
              fontSize: '1.5rem',
            }}>
              {user?.full_name.charAt(0).toUpperCase()}
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight={800} color="text.primary">
                {user?.full_name}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem', mt: 0.5 }}>
                {user?.email}
              </Typography>
            </Box>
          </Box>
          <Chip
            label={user?.role.toUpperCase()}
            size="medium"
            sx={{
              fontWeight: 800,
              borderRadius: '12px',
              background: theme === 'dark'
                ? 'linear-gradient(135deg, rgba(139,181,255,0.2) 0%, rgba(91,141,239,0.25) 100%)'
                : 'linear-gradient(135deg, rgba(0,98,255,0.1) 0%, rgba(91,141,239,0.15) 100%)',
              color: 'primary.main',
              border: '2px solid',
              borderColor: 'primary.main',
              px: 2,
              py: 1,
            }}
          />
        </Box>

        {/* Premium Menu Items */}
        <MenuItem onClick={() => { navigate('/profile'); handleMenuClose(); }}
          sx={{
            borderRadius: '16px',
            mx: 3,
            my: 2,
            py: 2,
            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              backgroundColor: theme === 'dark' 
                ? 'rgba(139,181,255,0.15)' 
                : 'rgba(0,98,255,0.08)',
              transform: 'translateX(12px)',
            }
          }}
        >
          <Person sx={{ mr: 3, color: 'primary.main', fontSize: '1.3rem' }} />
          <Typography fontWeight={700} fontSize="1rem">Profile</Typography>
        </MenuItem>

        {user?.role === 'brand' && (
          <MenuItem onClick={() => { navigate('/brand/dashboard'); handleMenuClose(); }}
            sx={{
              borderRadius: '16px',
              mx: 3,
              my: 2,
              py: 2,
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                backgroundColor: theme === 'dark' 
                  ? 'rgba(139,181,255,0.15)' 
                  : 'rgba(0,98,255,0.08)',
                transform: 'translateX(12px)',
              }
            }}
          >
            <Dashboard sx={{ mr: 3, color: 'primary.main', fontSize: '1.3rem' }} />
            <Typography fontWeight={700} fontSize="1rem">Dashboard</Typography>
          </MenuItem>
        )}

        {user?.role === 'admin' && (
          <MenuItem onClick={() => { navigate('/admin/dashboard'); handleMenuClose(); }}
            sx={{
              borderRadius: '16px',
              mx: 3,
              my: 2,
              py: 2,
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                backgroundColor: theme === 'dark' 
                  ? 'rgba(139,181,255,0.15)' 
                  : 'rgba(0,98,255,0.08)',
                transform: 'translateX(12px)',
              }
            }}
          >
            <AdminPanelSettings sx={{ mr: 3, color: 'primary.main', fontSize: '1.3rem' }} />
            <Typography fontWeight={700} fontSize="1rem">Admin Panel</Typography>
          </MenuItem>
        )}

        <Divider sx={{ my: 2, mx: 3, opacity: 0.8, borderWidth: '1px' }} />

        {/* Premium Logout Button */}
        <Box sx={{ p: 3, pt: 2 }}>
          <Button
            fullWidth
            variant="outlined"
            color="error"
            startIcon={<ExitToApp />}
            onClick={handleLogout}
            sx={{
              borderRadius: '16px',
              py: 2,
              textTransform: 'none',
              fontWeight: 800,
              fontSize: '1rem',
              border: '2px solid',
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                backgroundColor: 'error.main',
                color: 'white',
                transform: 'translateY(-2px)',
                boxShadow: '0 12px 35px rgba(255, 77, 79, 0.3)',
                borderColor: 'error.main',
              }
            }}
          >
            Logout
          </Button>
        </Box>
      </Menu>

      {/* Premium Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: 320,
            borderRadius: '0 24px 24px 0',
            background: theme === 'dark'
              ? 'linear-gradient(145deg, rgba(15,15,30,0.95) 0%, rgba(25,25,45,0.9) 100%)'
              : 'linear-gradient(145deg, rgba(255,255,255,0.98) 0%, rgba(248,251,255,0.95) 100%)',
            backdropFilter: 'blur(20px)',
            boxShadow: theme === 'dark'
              ? '0 25px 80px rgba(0,0,0,0.4)'
              : '0 25px 80px rgba(0,0,0,0.1)',
            border: 'none',
          },
        }}
      >
        <Box onClick={handleDrawerToggle} sx={{ textAlign: 'center', p: 4 }}>
          {/* Mobile Logo */}
          <Box sx={{
            mt: 2,
            mb: 5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <img
              src="/images/influesco-logo.png"
              alt="InfluesCO"
              style={{
                height: '36px',
                marginRight: '16px',
                objectFit: 'contain',
                filter: theme === 'dark' ? 'drop-shadow(0 0 12px rgba(91, 141, 239, 0.6))' : 'drop-shadow(0 0 8px rgba(0, 98, 255, 0.3))'
              }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const textElement = e.currentTarget.nextElementSibling as HTMLElement;
                if (textElement) {
                  textElement.style.display = 'block';
                }
              }}
            />
            <Typography variant="h5" sx={{ 
              color: 'primary.main', 
              fontWeight: 800, 
              display: 'none',
              background: theme === 'dark'
                ? 'linear-gradient(135deg, #8BB5FF 0%, #5B8DEF 100%)'
                : 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              InfluesCO
            </Typography>
          </Box>

          {/* Premium Theme Toggle */}
          <Box sx={{ px: 2, mb: 4 }}>
            <Button
              fullWidth
              variant="outlined"
              size="large"
              startIcon={theme === 'dark' ? <Brightness7 /> : <Brightness4 />}
              onClick={toggleTheme}
              sx={{
                borderRadius: '16px',
                py: 2,
                border: '2px solid',
                borderColor: 'primary.main',
                color: 'primary.main',
                textTransform: 'none',
                fontWeight: 800,
                fontSize: '1rem',
                background: theme === 'dark'
                  ? 'linear-gradient(135deg, rgba(139,181,255,0.1) 0%, rgba(91,141,239,0.15) 100%)'
                  : 'linear-gradient(135deg, rgba(0,98,255,0.06) 0%, rgba(91,141,239,0.1) 100%)',
                '&:hover': {
                  borderColor: 'primary.dark',
                  background: theme === 'dark'
                    ? 'linear-gradient(135deg, rgba(139,181,255,0.2) 0%, rgba(91,141,239,0.25) 100%)'
                    : 'linear-gradient(135deg, rgba(0,98,255,0.1) 0%, rgba(91,141,239,0.15) 100%)',
                }
              }}
            >
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </Button>
          </Box>

          <Divider sx={{ mb: 3, opacity: 0.8, borderWidth: '1px' }} />

          {/* Premium Menu Items */}
          <List sx={{ px: 2 }}>
            {menuItems.map((item, index) => (
              <ListItem key={index}
                onClick={item.onClick}
                sx={{
                  cursor: 'pointer',
                  borderRadius: '16px',
                  mb: 2,
                  py: 2,
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    backgroundColor: theme === 'dark' 
                      ? 'rgba(139,181,255,0.15)' 
                      : 'rgba(0,98,255,0.08)',
                    transform: 'translateX(12px)',
                  }
                }}
              >
                {item.icon && (
                  <Box sx={{ 
                    mr: 3, 
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    '& .MuiSvgIcon-root': {
                      fontSize: '1.4rem'
                    }
                  }}>
                    {item.icon}
                  </Box>
                )}
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontWeight: 800,
                    fontSize: '1.05rem'
                  }}
                />
              </ListItem>
            ))}
            
            {!user && (
              <Box sx={{ px: 2, mt: 4 }}>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => navigate('/brand/register')}
                  sx={{
                    textTransform: 'none',
                    borderRadius: '16px',
                    py: 2.5,
                    fontWeight: 800,
                    fontSize: '1.1rem',
                    letterSpacing: '0.5px',
                    boxShadow: '0 12px 35px rgba(0, 98, 255, 0.3)',
                    background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                    '&:hover': {
                      boxShadow: '0 20px 50px rgba(0, 98, 255, 0.4)',
                      background: 'linear-gradient(135deg, #0052D4 0%, #4F7BD9 100%)',
                      transform: 'translateY(-3px)',
                    }
                  }}
                >
                  Get Started
                </Button>
              </Box>
            )}
          </List>
        </Box>
      </Drawer>
    </>
  );
};