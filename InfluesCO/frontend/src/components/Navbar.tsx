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
  Home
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
    { text: 'Admin Login', onClick: () => navigate('/admin/login'), icon: <AdminPanelSettings /> },
  ];

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: 'center', p: 2 }}>
      <Box sx={{
        mt: 1,
        mb: 3,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        animation: 'fadeIn 0.4s ease-out'
      }}>
        <img
          src="/images/influesco-logo.png"
          alt="InfluesCO"
          style={{
            height: '38px',
            marginRight: '10px',
            objectFit: 'contain',
            filter: theme === 'dark' ? 'drop-shadow(0 0 8px rgba(91, 141, 239, 0.6))' : 'drop-shadow(0 0 8px rgba(0, 98, 255, 0.2))'
          }}
          onError={(e) => {
            // Fallback to text if logo fails to load
            e.currentTarget.style.display = 'none';
            const textElement = e.currentTarget.nextElementSibling as HTMLElement;
            if (textElement) {
              textElement.style.display = 'block';
            }
          }}
        />
        <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 'bold', display: 'none' }}>
          InfluesCO
        </Typography>
      </Box>
      <Box sx={{
        px: 2,
        mb: 2,
        pb: 2,
        borderBottom: '1px solid',
        borderColor: 'divider'
      }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1, textAlign: 'left' }}>
          {theme === 'dark' ? 'Dark Mode Activated' : 'Light Mode Activated'}
        </Typography>
        <Button
          fullWidth
          variant="outlined"
          size="small"
          startIcon={theme === 'dark' ? <Brightness7 /> : <Brightness4 />}
          onClick={toggleTheme}
          sx={{
            borderRadius: 2,
            py: 1,
            justifyContent: 'flex-start',
            borderColor: 'primary.main',
            color: 'primary.main',
            textTransform: 'none',
            background: theme === 'dark'
              ? 'linear-gradient(135deg, rgba(91, 141, 239, 0.1) 0%, rgba(139, 181, 255, 0.2) 100%)'
              : 'linear-gradient(135deg, rgba(0, 98, 255, 0.05) 0%, rgba(91, 141, 239, 0.1) 100%)',
          }}
        >
          Switch to {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </Button>
      </Box>
      <List sx={{ px: 1 }}>
        {menuItems.map((item, index) => (
          <ListItem key={index}
            onClick={item.onClick}
            sx={{
              cursor: 'pointer',
              borderRadius: 2,
              mb: 0.5,
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 98, 255, 0.05)',
              }
            }}
          >
            {item.icon && <Box sx={{ mr: 2, color: 'primary.main' }}>{item.icon}</Box>}
            <ListItemText
              primary={item.text}
              primaryTypographyProps={{
                fontWeight: 500
              }}
            />
          </ListItem>
        ))}
        {!user && (
          <Box sx={{ px: 2, mt: 2 }}>
            <Button
              fullWidth
              variant="contained"
              onClick={() => navigate('/brand/register')}
              sx={{
                textTransform: 'none',
                borderRadius: 3,
                py: 1.2,
                fontWeight: 600,
                boxShadow: '0 4px 14px 0 rgba(0, 98, 255, 0.2)',
                background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
              }}
            >
              Get Started
            </Button>
          </Box>
        )}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          backgroundColor: 'background.paper',
          color: 'text.primary',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
          background: theme === 'dark'
            ? 'linear-gradient(180deg, rgba(12,14,36,0.85) 0%, rgba(18,20,50,0.8) 100%)'
            : 'linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(248,250,255,0.9) 100%)',
          boxShadow: theme === 'dark'
            ? '0px 4px 20px rgba(0,0,0,0.2)'
            : '0px 4px 20px rgba(21,23,63,0.06)',
          transition: 'all 0.3s ease',
          animation: 'fadeIn 0.4s ease-out',
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Container maxWidth="xl">
          <Toolbar sx={{ py: 1 }}>
            {/* Logo */}
            <Box
              component={Link}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
                color: 'primary.main',
                mr: 4,
                flexGrow: { xs: 1, md: 0 },
                transition: 'transform 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <img
                src="/images/influesco-logo.png"
                alt="InfluesCO"
                style={{
                  height: '42px',
                  marginRight: '10px',
                  objectFit: 'contain',
                  filter: theme === 'dark' ? 'drop-shadow(0 0 8px rgba(91, 141, 239, 0.6))' : 'drop-shadow(0 0 8px rgba(0, 98, 255, 0.2))'
                }}
                onError={(e) => {
                  // Fallback to text if logo fails to load
                  e.currentTarget.style.display = 'none';
                  const textElement = e.currentTarget.nextElementSibling as HTMLElement;
                  if (textElement) {
                    textElement.style.display = 'block';
                  }
                }}
              />
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 'bold',
                  display: 'none', // Hidden by default, shown if logo fails
                }}
              >
                InfluesCO
              </Typography>
            </Box>

            {/* Desktop Navigation */}
            {!isMobile && (
              <>
                {/* Brand Navigation Links */}
                {user?.role === 'brand' ? (
                  <Box sx={{
                    flexGrow: 1,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: 1
                  }}>
                    {[
                      { text: 'Home', icon: <Home />, path: '/brand/dashboard' },
                      { text: 'Search Influencer', icon: <Search />, path: '/brand/search-influencer' },
                      { text: 'Analyze Channel', icon: <Analytics />, path: '/brand/analyze-channel' },
                      { text: 'My Plan', icon: <Payment />, path: '/brand/my-plan' },
                      { text: 'Profile', icon: <Person />, path: '/profile' },
                    ].map((item, index) => (
                      <Button
                        key={index}
                        component={Link}
                        to={item.path}
                        startIcon={item.icon}
                        sx={{
                          textTransform: 'none',
                          borderRadius: 2,
                          px: 2,
                          py: 1,
                          mx: 0.5,
                          fontWeight: 500,
                          fontSize: '0.875rem',
                          color: 'text.primary',
                          transition: 'all 0.3s ease',
                          background: 'transparent',
                          border: '1px solid transparent',
                          '&:hover': {
                            background: theme === 'dark'
                              ? 'linear-gradient(135deg, rgba(91, 141, 239, 0.1) 0%, rgba(139, 181, 255, 0.15) 100%)'
                              : 'linear-gradient(135deg, rgba(0, 98, 255, 0.05) 0%, rgba(91, 141, 239, 0.1) 100%)',
                            borderColor: theme === 'dark' ? 'rgba(91, 141, 239, 0.3)' : 'rgba(0, 98, 255, 0.2)',
                            transform: 'translateY(-1px)',
                            color: 'primary.main',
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
                
                {/* User Actions */}
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  flexShrink: 0
                }}>
                  {user ? (
                  <>
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'text.secondary',
                        mr: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        fontWeight: 500,
                        background: theme === 'dark'
                          ? 'linear-gradient(90deg, #A9B5E0 0%, #FFFFFF 100%)'
                          : 'linear-gradient(90deg, #5D6785 0%, #15173F 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }}
                    >
                      Welcome, {user.full_name}
                    </Typography>
                    <IconButton
                      size="large"
                      onClick={toggleTheme}
                      color="inherit"
                      className="animate-pulse"
                      sx={{
                        background: theme === 'dark'
                          ? 'linear-gradient(135deg, rgba(139, 181, 255, 0.1) 0%, rgba(91, 141, 239, 0.2) 100%)'
                          : 'linear-gradient(135deg, rgba(0, 98, 255, 0.05) 0%, rgba(91, 141, 239, 0.1) 100%)',
                        backdropFilter: 'blur(8px)',
                        border: '1px solid',
                        borderColor: theme === 'dark' ? 'rgba(91, 141, 239, 0.2)' : 'rgba(0, 98, 255, 0.1)',
                        boxShadow: theme === 'dark'
                          ? '0 0 10px rgba(91, 141, 239, 0.1)'
                          : '0 0 10px rgba(0, 98, 255, 0.05)',
                        borderRadius: '12px',
                        p: 1,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: theme === 'dark'
                            ? '0 0 15px rgba(91, 141, 239, 0.2)'
                            : '0 0 15px rgba(0, 98, 255, 0.1)',
                        }
                      }}
                    >
                      {theme === 'dark' ? <Brightness7 /> : <Brightness4 />}
                    </IconButton>
                    <IconButton
                      size="large"
                      onClick={handleProfileMenuOpen}
                      color="inherit"
                      sx={{
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                        }
                      }}
                    >
                      <Avatar sx={{
                        background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                        width: 38,
                        height: 38,
                        boxShadow: '0 0 10px rgba(91, 141, 239, 0.3)',
                        border: '2px solid',
                        borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.8)',
                      }}>
                        {user.full_name.charAt(0).toUpperCase()}
                      </Avatar>
                    </IconButton>
                  </>
                ) : (
                  <>
                    <IconButton
                      size="large"
                      onClick={toggleTheme}
                      color="inherit"
                      className="animate-pulse"
                      sx={{
                        mr: 1,
                        background: theme === 'dark'
                          ? 'linear-gradient(135deg, rgba(139, 181, 255, 0.1) 0%, rgba(91, 141, 239, 0.2) 100%)'
                          : 'linear-gradient(135deg, rgba(0, 98, 255, 0.05) 0%, rgba(91, 141, 239, 0.1) 100%)',
                        backdropFilter: 'blur(8px)',
                        border: '1px solid',
                        borderColor: theme === 'dark' ? 'rgba(91, 141, 239, 0.2)' : 'rgba(0, 98, 255, 0.1)',
                        boxShadow: theme === 'dark'
                          ? '0 0 10px rgba(91, 141, 239, 0.1)'
                          : '0 0 10px rgba(0, 98, 255, 0.05)',
                        borderRadius: '12px',
                        p: 1,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: theme === 'dark'
                            ? '0 0 15px rgba(91, 141, 239, 0.2)'
                            : '0 0 15px rgba(0, 98, 255, 0.1)',
                        }
                      }}
                    >
                      {theme === 'dark' ? <Brightness7 /> : <Brightness4 />}
                    </IconButton>
                    <Button
                      color="inherit"
                      component={Link}
                      to="/brand/login"
                      sx={{
                        textTransform: 'none',
                        borderRadius: '12px',
                        px: 2,
                        fontWeight: 500,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          backgroundColor: 'rgba(0, 98, 255, 0.05)',
                        }
                      }}
                    >
                      Brand Login
                    </Button>
                    <Button
                      color="inherit"
                      component={Link}
                      to="/admin/login"
                      sx={{
                        textTransform: 'none',
                        borderRadius: '12px',
                        px: 2,
                        fontWeight: 500,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          backgroundColor: 'rgba(0, 98, 255, 0.05)',
                        }
                      }}
                    >
                      Admin Login
                    </Button>
                    <Button
                      variant="contained"
                      component={Link}
                      to="/brand/register"
                      sx={{
                        textTransform: 'none',
                        borderRadius: 3,
                        px: 3,
                        py: 1.2,
                        fontWeight: 600,
                        boxShadow: '0 4px 14px 0 rgba(0, 98, 255, 0.2)',
                        background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: '0 6px 20px 0 rgba(0, 98, 255, 0.3)',
                          background: 'linear-gradient(135deg, #0045CB 0%, #0062FF 100%)',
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

            {/* Mobile menu button */}
            {isMobile && (
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{
                  background: theme === 'dark'
                    ? 'linear-gradient(135deg, rgba(139, 181, 255, 0.1) 0%, rgba(91, 141, 239, 0.2) 100%)'
                    : 'linear-gradient(135deg, rgba(0, 98, 255, 0.05) 0%, rgba(91, 141, 239, 0.1) 100%)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid',
                  borderColor: theme === 'dark' ? 'rgba(91, 141, 239, 0.2)' : 'rgba(0, 98, 255, 0.1)',
                  borderRadius: '10px',
                  p: 0.8,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  }
                }}
              >
                <MenuIcon />
              </IconButton>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      {/* Profile Menu */}
      <Menu
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'top',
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
            mt: 4,
            minWidth: 220,
            borderRadius: 3,
            overflow: 'hidden',
            animation: 'menuFade 0.2s ease-out',
            background: theme === 'dark'
              ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
            boxShadow: theme === 'dark'
              ? '0px 8px 24px rgba(0, 0, 0, 0.5)'
              : '0px 8px 24px rgba(21, 23, 63, 0.12)',
            border: '1px solid',
            borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(21, 23, 63, 0.05)',
          },
        }}
      >
        <Box sx={{ p: 2, mb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="subtitle1" fontWeight={600} color="primary">
            {user?.full_name}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {user?.email}
          </Typography>
          <Chip
            label={user?.role.toUpperCase()}
            size="small"
            sx={{
              fontWeight: 600,
              borderRadius: 1.5,
              background: theme === 'dark'
                ? 'linear-gradient(135deg, rgba(91, 141, 239, 0.2) 0%, rgba(139, 181, 255, 0.3) 100%)'
                : 'linear-gradient(135deg, rgba(0, 98, 255, 0.1) 0%, rgba(91, 141, 239, 0.2) 100%)',
              color: 'primary.main',
              px: 1
            }}
          />
        </Box>
        <MenuItem onClick={() => { navigate('/profile'); handleMenuClose(); }}
          sx={{
            borderRadius: 2,
            mx: 1,
            mb: 0.5,
            transition: 'all 0.2s ease',
            '&:hover': {
              backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 98, 255, 0.05)',
              transform: 'translateX(5px)'
            }
          }}
        >
          <Person sx={{ mr: 1.5, color: 'primary.main' }} />
          Profile
        </MenuItem>
        {user?.role === 'brand' && (
          <MenuItem onClick={() => { navigate('/brand/dashboard'); handleMenuClose(); }}
            sx={{
              borderRadius: 2,
              mx: 1,
              mb: 0.5,
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 98, 255, 0.05)',
                transform: 'translateX(5px)'
              }
            }}
          >
            <Dashboard sx={{ mr: 1.5, color: 'primary.main' }} />
            Dashboard
          </MenuItem>
        )}
        {user?.role === 'admin' && (
          <MenuItem onClick={() => { navigate('/admin/dashboard'); handleMenuClose(); }}
            sx={{
              borderRadius: 2,
              mx: 1,
              mb: 0.5,
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 98, 255, 0.05)',
                transform: 'translateX(5px)'
              }
            }}
          >
            <AdminPanelSettings sx={{ mr: 1.5, color: 'primary.main' }} />
            Admin Panel
          </MenuItem>
        )}
        <Box sx={{ px: 1, pb: 1, pt: 0.5 }}>
          <Button
            fullWidth
            variant="outlined"
            color="error"
            startIcon={<ExitToApp />}
            onClick={handleLogout}
            sx={{
              mt: 1,
              borderRadius: 2,
              textTransform: 'none',
              transition: 'all 0.2s ease',
              borderWidth: '1px',
              '&:hover': {
                borderWidth: '1px',
                backgroundColor: 'rgba(255, 77, 79, 0.05)'
              }
            }}
          >
            Logout
          </Button>
        </Box>
      </Menu>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: 280,
            borderRadius: '0 16px 16px 0',
            background: theme === 'dark'
              ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
            boxShadow: theme === 'dark'
              ? '0px 8px 24px rgba(0, 0, 0, 0.5)'
              : '0px 8px 24px rgba(21, 23, 63, 0.12)',
          },
        }}
      >
        {drawer}
      </Drawer>
    </>
  );
};
