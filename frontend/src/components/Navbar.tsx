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
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  Person,
  ExitToApp,
  AdminPanelSettings,
  Brightness4,
  Brightness7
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
    { text: 'Profile', icon: <Person />, onClick: () => navigate('/profile') },
    ...(user.role === 'brand' ? [{ text: 'Dashboard', icon: <Dashboard />, onClick: () => navigate('/brand/dashboard') }] : []),
    ...(user.role === 'admin' ? [{ text: 'Admin Panel', icon: <AdminPanelSettings />, onClick: () => navigate('/admin/dashboard') }] : []),
    { text: 'Logout', icon: <ExitToApp />, onClick: handleLogout },
  ] : [
    { text: 'Brand Login', onClick: () => navigate('/brand/login') },
    { text: 'Admin Login', onClick: () => navigate('/admin/login') },
  ];

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: 'center' }}>
      <Box sx={{ my: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <img
          src="/images/influesco-logo.png"
          alt="InfluesCO"
          style={{
            height: '32px',
            marginRight: '8px',
            objectFit: 'contain'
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
      <List>
        {menuItems.map((item, index) => (
          <ListItem key={index} onClick={item.onClick} sx={{ cursor: 'pointer' }}>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
        <ListItem onClick={toggleTheme} sx={{ cursor: 'pointer' }}>
          <ListItemText
            primary={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            sx={{
              '& .MuiListItemText-primary': {
                color: 'primary.main',
                fontWeight: 'bold'
              }
            }}
          />
        </ListItem>
        {!user && (
          <ListItem onClick={() => navigate('/brand/register')} sx={{ cursor: 'pointer' }}>
            <ListItemText
              primary="Get Started"
              sx={{
                '& .MuiListItemText-primary': {
                  color: 'primary.main',
                  fontWeight: 'bold'
                }
              }}
            />
          </ListItem>
        )}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar 
        position="static" 
        elevation={1} 
        sx={{
          backgroundColor: 'background.paper',
          color: 'text.primary',
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Container maxWidth="xl">
          <Toolbar>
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
              }}
            >
              <img
                src="/images/influesco-logo.png"
                alt="InfluesCO"
                style={{
                  height: '40px',
                  marginRight: '8px',
                  objectFit: 'contain'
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
              <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 2 }}>
                {user ? (
                  <>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mr: 2 }}>
                      Welcome, {user.full_name}
                    </Typography>
                    <IconButton
                      size="large"
                      onClick={toggleTheme}
                      color="inherit"
                    >
                      {theme === 'dark' ? <Brightness7 /> : <Brightness4 />}
                    </IconButton>
                    <IconButton
                      size="large"
                      onClick={handleProfileMenuOpen}
                      color="inherit"
                    >
                      <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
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
                      sx={{ mr: 1 }}
                    >
                      {theme === 'dark' ? <Brightness7 /> : <Brightness4 />}
                    </IconButton>
                    <Button
                      color="inherit"
                      component={Link}
                      to="/brand/login"
                      sx={{ textTransform: 'none' }}
                    >
                      Brand Login
                    </Button>
                    <Button
                      color="inherit"
                      component={Link}
                      to="/admin/login"
                      sx={{ textTransform: 'none' }}
                    >
                      Admin Login
                    </Button>
                    <Button
                      variant="contained"
                      component={Link}
                      to="/brand/register"
                      sx={{
                        textTransform: 'none',
                        borderRadius: 2,
                        px: 3,
                        py: 1
                      }}
                    >
                      Get Started
                    </Button>
                  </>
                )}
              </Box>
            )}

            {/* Mobile menu button */}
            {isMobile && (
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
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
            minWidth: 200,
          },
        }}
      >
        <MenuItem onClick={() => { navigate('/profile'); handleMenuClose(); }}>
          <Person sx={{ mr: 1 }} />
          Profile
        </MenuItem>
        {user?.role === 'brand' && (
          <MenuItem onClick={() => { navigate('/brand/dashboard'); handleMenuClose(); }}>
            <Dashboard sx={{ mr: 1 }} />
            Dashboard
          </MenuItem>
        )}
        {user?.role === 'admin' && (
          <MenuItem onClick={() => { navigate('/admin/dashboard'); handleMenuClose(); }}>
            <AdminPanelSettings sx={{ mr: 1 }} />
            Admin Panel
          </MenuItem>
        )}
        <MenuItem onClick={handleLogout}>
          <ExitToApp sx={{ mr: 1 }} />
          Logout
        </MenuItem>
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
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 240 },
        }}
      >
        {drawer}
      </Drawer>
    </>
  );
};
