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
  ListItemIcon,
  ListItemText,
  LinearProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Menu,
  MenuItem,
  Alert,
  Divider,
} from '@mui/material';
import {
  People,
  Campaign,
  Analytics,
  Settings,
  CheckCircle,
  TrendingUp,
  Storage,
  Security,
  Api,
  MoreVert,
  Edit,
  Delete,
  Visibility,
  PersonAdd,
  VideoCall,
  Assessment,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  color: 'primary' | 'success' | 'warning' | 'error' | 'info';
  trend?: number;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, subtitle, icon, color, trend }) => (
  <Card
    sx={{
      height: '100%',
      borderRadius: 3,
      border: '1px solid',
      borderColor: 'divider',
      transition: 'all 0.3s ease',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
      },
    }}
  >
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Box>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {title}
          </Typography>
          <Typography variant="h3" component="div" sx={{ fontWeight: 700, color: `${color}.main`, mb: 1 }}>
            {value}
          </Typography>
          {trend && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TrendingUp sx={{ fontSize: 16, color: trend > 0 ? 'success.main' : 'error.main' }} />
              <Typography variant="body2" color={trend > 0 ? 'success.main' : 'error.main'}>
                {trend > 0 ? '+' : ''}{trend}% from last month
              </Typography>
            </Box>
          )}
        </Box>
        <Box sx={{ color: `${color}.main` }}>
          {icon}
        </Box>
      </Box>
      <Typography variant="body2" color="text.secondary">
        {subtitle}
      </Typography>
    </CardContent>
  </Card>
);

interface RecentActivityItem {
  id: string;
  type: 'user' | 'system' | 'campaign';
  title: string;
  description: string;
  timestamp: string;
  icon: React.ReactNode;
  status: 'success' | 'warning' | 'info';
}

const recentActivities: RecentActivityItem[] = [
  {
    id: '1',
    type: 'user',
    title: 'New Brand Registration',
    description: 'TechCorp LLC registered as a new brand',
    timestamp: '2 hours ago',
    icon: <PersonAdd />,
    status: 'success',
  },
  {
    id: '2',
    type: 'system',
    title: 'Database Backup Completed',
    description: 'Scheduled backup completed successfully',
    timestamp: '4 hours ago',
    icon: <Storage />,
    status: 'success',
  },
  {
    id: '3',
    type: 'campaign',
    title: 'Campaign Analytics Updated',
    description: 'Monthly campaign performance metrics refreshed',
    timestamp: '6 hours ago',
    icon: <Assessment />,
    status: 'info',
  },
];

const mockUsers = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Brand', status: 'Active', joinDate: '2024-01-15' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'Brand', status: 'Active', joinDate: '2024-02-20' },
  { id: 3, name: 'Mike Johnson', email: 'mike@example.com', role: 'Brand', status: 'Inactive', joinDate: '2024-03-10' },
];

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { theme: themeMode } = useThemeContext();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, userId: number) => {
    setAnchorEl(event.currentTarget);
    setSelectedUserId(userId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedUserId(null);
  };

  const handleUserAction = (action: string) => {
    console.log(`${action} user ${selectedUserId}`);
    handleMenuClose();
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
      <Container maxWidth="xl" sx={{ py: 8, position: 'relative', zIndex: 1 }}>
        {/* Header Section */}
        <Box sx={{ mb: 6, animation: 'fadeIn 0.8s ease-out' }}>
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
              mb: 2,
            }}
          >
            Admin Dashboard
          </Typography>
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{ mb: 2 }}
          >
            Welcome back, {user?.full_name}! Here's what's happening with your platform.
          </Typography>
          
          <Alert severity="success" sx={{ maxWidth: '600px' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CheckCircle fontSize="small" />
              <Typography variant="body2">
                All systems are operational. Platform is running smoothly.
              </Typography>
            </Box>
          </Alert>
        </Box>

        {/* Metrics Cards */}
        <Grid container spacing={3} sx={{ mb: 6 }}>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <MetricCard
              title="Total Brands"
              value={247}
              subtitle="Registered brand accounts"
              icon={<People sx={{ fontSize: 40 }} />}
              color="primary"
              trend={12}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <MetricCard
              title="Influencers"
              value="12.5K"
              subtitle="YouTube creators in database"
              icon={<VideoCall sx={{ fontSize: 40 }} />}
              color="success"
              trend={8}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <MetricCard
              title="Active Campaigns"
              value={89}
              subtitle="Currently running campaigns"
              icon={<Campaign sx={{ fontSize: 40 }} />}
              color="info"
              trend={-3}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <MetricCard
              title="Revenue"
              value="$24.5K"
              subtitle="Monthly recurring revenue"
              icon={<TrendingUp sx={{ fontSize: 40 }} />}
              color="warning"
              trend={15}
            />
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          {/* Admin Actions */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Card
              sx={{
                height: 'fit-content',
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                  Quick Actions
                </Typography>
                <List disablePadding>
                  <ListItem disablePadding sx={{ mb: 1 }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<People />}
                      sx={{
                        justifyContent: 'flex-start',
                        p: 2,
                        borderRadius: 2,
                        textAlign: 'left',
                      }}
                    >
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          Manage Users
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          View and manage brand accounts
                        </Typography>
                      </Box>
                    </Button>
                  </ListItem>
                  <ListItem disablePadding sx={{ mb: 1 }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<VideoCall />}
                      sx={{
                        justifyContent: 'flex-start',
                        p: 2,
                        borderRadius: 2,
                        textAlign: 'left',
                      }}
                    >
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          Manage Influencers
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Add and update creator profiles
                        </Typography>
                      </Box>
                    </Button>
                  </ListItem>
                  <ListItem disablePadding sx={{ mb: 1 }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<Analytics />}
                      sx={{
                        justifyContent: 'flex-start',
                        p: 2,
                        borderRadius: 2,
                        textAlign: 'left',
                      }}
                    >
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          Analytics
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Platform usage and metrics
                        </Typography>
                      </Box>
                    </Button>
                  </ListItem>
                  <ListItem disablePadding>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<Settings />}
                      sx={{
                        justifyContent: 'flex-start',
                        p: 2,
                        borderRadius: 2,
                        textAlign: 'left',
                      }}
                    >
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          System Settings
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Configure platform settings
                        </Typography>
                      </Box>
                    </Button>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Activity */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <Card
              sx={{
                height: 'fit-content',
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                  Recent Activity
                </Typography>
                <List disablePadding>
                  {recentActivities.map((activity, index) => (
                    <React.Fragment key={activity.id}>
                      <ListItem disablePadding sx={{ py: 2 }}>
                        <ListItemIcon>
                          <Avatar
                            sx={{
                              bgcolor: `${activity.status}.light`,
                              color: `${activity.status}.main`,
                              width: 40,
                              height: 40,
                            }}
                          >
                            {activity.icon}
                          </Avatar>
                        </ListItemIcon>
                        <ListItemText
                          primary={activity.title}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {activity.description}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {activity.timestamp}
                              </Typography>
                            </Box>
                          }
                        />
                        <Chip
                          label={activity.type}
                          size="small"
                          variant="outlined"
                          sx={{ textTransform: 'capitalize' }}
                        />
                      </ListItem>
                      {index < recentActivities.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* System Status */}
        <Card sx={{ mt: 4, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
              System Status
            </Typography>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 4 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    backgroundColor: 'success.light',
                    color: 'success.contrastText',
                    borderRadius: 2,
                  }}
                >
                  <Api sx={{ fontSize: 48, mb: 2 }} />
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    API Status
                  </Typography>
                  <Chip label="Online & Running" color="success" size="small" />
                  <LinearProgress
                    variant="determinate"
                    value={100}
                    sx={{ mt: 2, backgroundColor: 'success.dark' }}
                  />
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    backgroundColor: 'success.light',
                    color: 'success.contrastText',
                    borderRadius: 2,
                  }}
                >
                  <Storage sx={{ fontSize: 48, mb: 2 }} />
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    Database
                  </Typography>
                  <Chip label="Connected" color="success" size="small" />
                  <LinearProgress
                    variant="determinate"
                    value={95}
                    sx={{ mt: 2, backgroundColor: 'success.dark' }}
                  />
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    backgroundColor: 'info.light',
                    color: 'info.contrastText',
                    borderRadius: 2,
                  }}
                >
                  <Security sx={{ fontSize: 48, mb: 2 }} />
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    Security
                  </Typography>
                  <Chip label="JWT + OAuth Active" color="info" size="small" />
                  <LinearProgress
                    variant="determinate"
                    value={100}
                    sx={{ mt: 2, backgroundColor: 'info.dark' }}
                  />
                </Paper>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* User Management Table */}
        <Card sx={{ mt: 4, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                Recent Users
              </Typography>
              <Button variant="contained" startIcon={<PersonAdd />} sx={{ borderRadius: 2 }}>
                Add User
              </Button>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Join Date</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockUsers.map((user) => (
                    <TableRow key={user.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            {user.name.charAt(0)}
                          </Avatar>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {user.name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Chip label={user.role} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={user.status}
                          size="small"
                          color={user.status === 'Active' ? 'success' : 'default'}
                        />
                      </TableCell>
                      <TableCell>{new Date(user.joinDate).toLocaleDateString()}</TableCell>
                      <TableCell align="right">
                        <IconButton
                          onClick={(e) => handleMenuClick(e, user.id)}
                          size="small"
                        >
                          <MoreVert />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* Action Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          PaperProps={{
            sx: { borderRadius: 2, minWidth: 150 }
          }}
        >
          <MenuItem onClick={() => handleUserAction('view')}>
            <ListItemIcon>
              <Visibility fontSize="small" />
            </ListItemIcon>
            <ListItemText>View</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleUserAction('edit')}>
            <ListItemIcon>
              <Edit fontSize="small" />
            </ListItemIcon>
            <ListItemText>Edit</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleUserAction('delete')} sx={{ color: 'error.main' }}>
            <ListItemIcon>
              <Delete fontSize="small" sx={{ color: 'error.main' }} />
            </ListItemIcon>
            <ListItemText>Delete</ListItemText>
          </MenuItem>
        </Menu>
      </Container>
    </Box>
  );
};
