import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Divider,
  InputAdornment,
  IconButton,
  Alert,
} from '@mui/material';
import {
  Email,
  Lock,
  Visibility,
  VisibilityOff,
  Google,
  AdminPanelSettings,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';

export const BrandLogin: React.FC = () => {
  const { user, login, googleLogin } = useAuth();
  const { theme: themeMode } = useThemeContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to="/brand/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await login(email, password, 'brand');
    } catch (error: any) {
      setError(error.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await googleLogin();
    } catch (error: any) {
      setError(error.message || 'Google login failed. Please try again.');
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Box
      sx={{
        minHeight: '85vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 6,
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
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          bottom: '10%',
          left: '5%',
          width: '30%',
          height: '40%',
          background: themeMode === 'dark'
            ? 'radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, rgba(99, 102, 241, 0) 70%)'
            : 'radial-gradient(circle, rgba(99, 102, 241, 0.04) 0%, rgba(99, 102, 241, 0) 70%)',
          zIndex: 0,
          pointerEvents: 'none',
        }
      }}
    >
      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1 }}>
        <Box
          sx={{
            textAlign: 'center',
            mb: 5,
            animation: 'fadeIn 0.6s ease-out',
          }}
        >
          <Typography
            variant="h2"
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 'bold',
              fontSize: { xs: '2.5rem', md: '3rem' },
              mb: 2,
            }}
          >
            Brand Login
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: 'text.secondary',
              maxWidth: 400,
              mx: 'auto',
              lineHeight: 1.5,
            }}
          >
            Sign in to your <Box component="span" sx={{
              fontWeight: 'bold',
              color: themeMode === 'dark' ? 'primary.light' : 'primary.main',
            }}>InfluesCO</Box> brand account
          </Typography>
        </Box>

        <Paper
          elevation={themeMode === 'dark' ? 6 : 4}
          sx={{
            p: { xs: 4, md: 5 },
            borderRadius: 4,
            background: themeMode === 'dark'
              ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
            border: '1px solid',
            borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: themeMode === 'dark'
              ? '0 20px 40px rgba(0, 0, 0, 0.2)'
              : '0 20px 40px rgba(0, 98, 255, 0.1)',
            animation: 'scaleIn 0.5s ease-out',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '100%',
              background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0) 100%)',
              transform: 'translateX(-100%)',
              animation: 'shimmer 5s infinite',
            }
          }}
        >
          {error && (
            <Alert
              severity="error"
              sx={{
                mb: 4,
                borderRadius: 2,
                animation: 'fadeIn 0.3s ease-out',
                boxShadow: themeMode === 'dark'
                  ? '0 4px 12px rgba(255, 59, 59, 0.2)'
                  : '0 4px 12px rgba(255, 59, 59, 0.1)',
              }}
            >
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Box
              sx={{
                mb: 3,
                '& .MuiTextField-root': {
                  transition: 'transform 0.2s ease',
                  '&:focus-within': {
                    transform: 'translateY(-2px)',
                  }
                }
              }}
            >
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email sx={{ color: themeMode === 'dark' ? 'primary.light' : 'primary.main' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  mb: 3,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    transition: 'all 0.3s ease',
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                      borderWidth: '2px',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                    },
                  }
                }}
              />

              <TextField
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: themeMode === 'dark' ? 'primary.light' : 'primary.main' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={togglePasswordVisibility}
                        edge="end"
                        sx={{
                          color: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                          transition: 'transform 0.2s ease',
                          '&:hover': {
                            transform: 'scale(1.1)',
                            background: 'transparent',
                          }
                        }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Box sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                mt: 0.5,
                mb: 2
              }}>
                <Typography
                  variant="body2"
                  sx={{
                    color: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                    cursor: 'pointer',
                    fontWeight: 500,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      textDecoration: 'underline',
                      opacity: 0.9,
                    }
                  }}
                >
                  Forgot password?
                </Typography>
              </Box>
            </Box>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                py: 1.8,
                mb: 4,
                textTransform: 'none',
                fontSize: '1.1rem',
                fontWeight: 600,
                borderRadius: 2,
                background: themeMode === 'dark'
                  ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                  : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                boxShadow: themeMode === 'dark'
                  ? '0 8px 20px rgba(91, 141, 239, 0.3)'
                  : '0 8px 20px rgba(0, 98, 255, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: themeMode === 'dark'
                    ? '0 12px 28px rgba(91, 141, 239, 0.4)'
                    : '0 12px 28px rgba(0, 98, 255, 0.3)',
                },
                '&:disabled': {
                  background: themeMode === 'dark'
                    ? 'linear-gradient(135deg, rgba(91, 141, 239, 0.5) 0%, rgba(99, 102, 241, 0.5) 100%)'
                    : 'linear-gradient(135deg, rgba(0, 98, 255, 0.5) 0%, rgba(99, 102, 241, 0.5) 100%)',
                }
              }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>

            <Divider sx={{
              mb: 3,
              '&::before, &::after': {
                borderColor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)',
              }
            }}>
              <Typography
                variant="body2"
                sx={{
                  color: themeMode === 'dark' ? 'grey.400' : 'text.secondary',
                  px: 1.5,
                }}
              >
                Or continue with
              </Typography>
            </Divider>

            <Button
              type="button"
              fullWidth
              variant="outlined"
              size="large"
              onClick={handleGoogleLogin}
              disabled={loading}
              startIcon={<Google />}
              sx={{
                py: 1.8,
                textTransform: 'none',
                fontSize: '1.1rem',
                fontWeight: 500,
                borderRadius: 2,
                borderWidth: '2px',
                borderColor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)',
                color: themeMode === 'dark' ? 'white' : 'text.primary',
                backgroundColor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
                  borderColor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                  transform: 'translateY(-2px)',
                },
                '&:disabled': {
                  borderColor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
                  color: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                }
              }}
            >
              Continue with Google
            </Button>
          </form>

          <Box sx={{ mt: 4, textAlign: 'center', animation: 'fadeIn 0.6s ease-out 0.3s both' }}>
            <Typography
              variant="body2"
              sx={{ color: themeMode === 'dark' ? 'grey.400' : 'text.secondary' }}
            >
              Don't have an account?{' '}
              <Link
                to="/brand/register"
                style={{
                  color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                  fontWeight: 600,
                  textDecoration: 'none',
                  transition: 'all 0.2s ease',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.textDecoration = 'underline';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.textDecoration = 'none';
                }}
              >
                Sign up here
              </Link>
            </Typography>
          </Box>
        </Paper>

        <Box sx={{ textAlign: 'center', mt: 4, animation: 'fadeIn 0.6s ease-out 0.4s both' }}>
          <Link
            to="/admin/login"
            style={{
              textDecoration: 'none',
              fontSize: '0.875rem',
              transition: 'all 0.2s ease',
            }}
          >
            <Typography
              variant="body2"
              sx={{
                color: themeMode === 'dark' ? 'grey.400' : 'text.secondary',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                transition: 'all 0.2s ease',
                '&:hover': {
                  color: themeMode === 'dark' ? 'grey.300' : 'text.primary',
                  transform: 'translateY(-1px)',
                }
              }}
            >
              <AdminPanelSettings fontSize="small" />
              Admin? Login here
            </Typography>
          </Link>
        </Box>
      </Container>
    </Box>
  );
};
