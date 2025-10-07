import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Avatar,
  Chip,
  List,
  ListItem,
  ListItemText,
  TextField,
  Divider,
  Alert,
  IconButton,
} from '@mui/material';
import {
  Edit,
  PhotoCamera,
  AdminPanelSettings,
  Business,
  CheckCircle,
  Warning,
  CalendarToday,
  Campaign,
  TrendingUp,
  People,
  Analytics,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';

export const Profile: React.FC = () => {
  const { user } = useAuth();
  const { theme: themeMode } = useThemeContext();
  const [isEditing, setIsEditing] = useState(false);

  if (!user) {
    return null;
  }

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const handleSave = () => {
    // TODO: Implement save functionality
    setIsEditing(false);
    console.log('Saving profile changes...');
  };

  const handleUploadPhoto = () => {
    // TODO: Implement photo upload
    console.log('Uploading photo...');
  };

  return (
    <Box sx={{ 
      minHeight: '100vh',
      position: 'relative',
      overflow: 'hidden',
      '&::before': {
        content: '""',
        position: 'absolute',
        top: '10%',
        right: '5%',
        width: '40%',
        height: '60%',
        background: themeMode === 'dark'
          ? 'radial-gradient(circle, rgba(91, 141, 239, 0.08) 0%, rgba(91, 141, 239, 0) 70%)'
          : 'radial-gradient(circle, rgba(0, 98, 255, 0.04) 0%, rgba(0, 98, 255, 0) 70%)',
        zIndex: 0,
        pointerEvents: 'none',
      }
    }}>
      <Container maxWidth="lg" sx={{ py: 8, position: 'relative', zIndex: 1 }}>
        {/* Header Section */}
        <Box sx={{ textAlign: 'center', mb: 6, animation: 'fadeIn 0.8s ease-out' }}>
          <Typography
            variant="h2"
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 700,
              background: themeMode === 'dark'
                ? 'linear-gradient(45deg, #ffffff 30%, #e3f2fd 90%)'
                : 'linear-gradient(45deg, #1976d2 30%, #0d47a1 90%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textAlign: 'center',
              mb: 3,
            }}
          >
            Profile
          </Typography>
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{
              maxWidth: '600px',
              mx: 'auto',
              lineHeight: 1.6,
            }}
          >
            Manage your account information and preferences
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Main Profile Section */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <Card
              sx={{
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                transition: 'all 0.3s ease',
                '&:hover': {
                  boxShadow: themeMode === 'dark' 
                    ? '0 8px 32px rgba(0,0,0,0.3)' 
                    : '0 8px 32px rgba(0,0,0,0.1)',
                },
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                  <Typography variant="h4" component="h2" sx={{ fontWeight: 700 }}>
                    Account Information
                  </Typography>
                  <Button
                    variant={isEditing ? 'contained' : 'outlined'}
                    startIcon={<Edit />}
                    onClick={isEditing ? handleSave : handleEditToggle}
                    sx={{ borderRadius: 2 }}
                  >
                    {isEditing ? 'Save Changes' : 'Edit Profile'}
                  </Button>
                </Box>

                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Full Name
                      </Typography>
                      {isEditing ? (
                        <TextField
                          fullWidth
                          defaultValue={user.full_name}
                          variant="outlined"
                          sx={{ borderRadius: 2 }}
                        />
                      ) : (
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {user.full_name}
                        </Typography>
                      )}
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Email Address
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {user.email}
                        </Typography>
                        {user.is_verified ? (
                          <Chip 
                            icon={<CheckCircle />} 
                            label="Verified" 
                            size="small" 
                            color="success" 
                            variant="outlined"
                          />
                        ) : (
                          <Chip 
                            icon={<Warning />} 
                            label="Not Verified" 
                            size="small" 
                            color="warning" 
                            variant="outlined"
                          />
                        )}
                      </Box>
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Account Type
                      </Typography>
                      <Chip
                        icon={user.role === 'admin' ? <AdminPanelSettings /> : <Business />}
                        label={user.role === 'admin' ? 'Administrator' : 'Brand Account'}
                        color={user.role === 'admin' ? 'error' : 'primary'}
                        sx={{ fontWeight: 600 }}
                      />
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Account Status
                      </Typography>
                      <Chip
                        label={user.is_active ? 'Active' : 'Inactive'}
                        color={user.is_active ? 'success' : 'error'}
                        sx={{ fontWeight: 600 }}
                      />
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Member Since
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CalendarToday sx={{ fontSize: 18, color: 'text.secondary' }} />
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {new Date(user.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>

                {isEditing && (
                  <Alert severity="info" sx={{ mt: 3 }}>
                    Changes will be saved to your account. Some changes may require email verification.
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Sidebar */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Profile Photo Card */}
              <Card
                sx={{
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                  textAlign: 'center',
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ position: 'relative', display: 'inline-block', mb: 3 }}>
                    <Avatar
                      sx={{ 
                        width: 120, 
                        height: 120, 
                        mx: 'auto',
                        fontSize: '3rem',
                        border: '4px solid',
                        borderColor: 'primary.main',
                      }}
                      src={user.profile_image}
                    >
                      {user.full_name.charAt(0).toUpperCase()}
                    </Avatar>
                    <IconButton
                      onClick={handleUploadPhoto}
                      sx={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        backgroundColor: 'primary.main',
                        color: 'white',
                        '&:hover': {
                          backgroundColor: 'primary.dark',
                        },
                      }}
                      size="small"
                    >
                      <PhotoCamera fontSize="small" />
                    </IconButton>
                  </Box>
                  <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                    {user.full_name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize', mb: 2 }}>
                    {user.role}
                  </Typography>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<PhotoCamera />}
                    onClick={handleUploadPhoto}
                    sx={{ borderRadius: 2 }}
                  >
                    Change Photo
                  </Button>
                </CardContent>
              </Card>

              {/* Quick Stats Card */}
              <Card
                sx={{
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                    Quick Stats
                  </Typography>
                  <List disablePadding>
                    {user.role === 'brand' ? (
                      <>
                        <ListItem disablePadding sx={{ mb: 2 }}>
                          <Campaign sx={{ mr: 2, color: 'primary.main' }} />
                          <ListItemText
                            primary="Campaigns Created"
                            secondary="0"
                            secondaryTypographyProps={{
                              sx: { fontWeight: 600, fontSize: '1.1rem', color: 'text.primary' }
                            }}
                          />
                        </ListItem>
                        <Divider sx={{ my: 2 }} />
                        <ListItem disablePadding sx={{ mb: 2 }}>
                          <People sx={{ mr: 2, color: 'success.main' }} />
                          <ListItemText
                            primary="Influencers Contacted"
                            secondary="0"
                            secondaryTypographyProps={{
                              sx: { fontWeight: 600, fontSize: '1.1rem', color: 'text.primary' }
                            }}
                          />
                        </ListItem>
                        <Divider sx={{ my: 2 }} />
                        <ListItem disablePadding>
                          <TrendingUp sx={{ mr: 2, color: 'info.main' }} />
                          <ListItemText
                            primary="Total Reach"
                            secondary="0"
                            secondaryTypographyProps={{
                              sx: { fontWeight: 600, fontSize: '1.1rem', color: 'text.primary' }
                            }}
                          />
                        </ListItem>
                      </>
                    ) : (
                      <>
                        <ListItem disablePadding sx={{ mb: 2 }}>
                          <People sx={{ mr: 2, color: 'primary.main' }} />
                          <ListItemText
                            primary="Users Managed"
                            secondary="0"
                            secondaryTypographyProps={{
                              sx: { fontWeight: 600, fontSize: '1.1rem', color: 'text.primary' }
                            }}
                          />
                        </ListItem>
                        <Divider sx={{ my: 2 }} />
                        <ListItem disablePadding>
                          <Analytics sx={{ mr: 2, color: 'success.main' }} />
                          <ListItemText
                            primary="System Uptime"
                            secondary="100%"
                            secondaryTypographyProps={{
                              sx: { fontWeight: 600, fontSize: '1.1rem', color: 'text.primary' }
                            }}
                          />
                        </ListItem>
                      </>
                    )}
                  </List>
                </CardContent>
              </Card>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};
