import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  CircularProgress,
  Alert,
  Paper,
  LinearProgress,
  Fade,
  Dialog,
  DialogContent,
  Tooltip,
} from '@mui/material';
import {
  Search,
  TrendingUp,
  Visibility,
  Person,
  Topic,
  Tag,
  CheckCircle,
  Error,
  AutoFixHigh,
} from '@mui/icons-material';
import { useThemeContext } from '../contexts/ThemeContext';
import api from '../services/api';
import ProductDescriptionRefinement from '../components/ProductDescriptionRefinement';

type Item = {
  channel_id: string;
  title: string;
  description: string;
  similarity: number;
  subscriber_count: number;
  view_count: number;
  topics?: string[];
  tags?: string[];
};

export const SearchInfluencer: React.FC = () => {
  const { theme: themeMode } = useThemeContext();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [showRefinement, setShowRefinement] = useState(false);

  const onSearch = async () => {
    if (query.trim().length < 20) return;
    
    setError(null);
    setLoading(true);
    setItems([]);
    try {
      const res = await api.post('/recommendations/influencers', {
        brand_desc: query.trim(),
        top_k: 12,
        strategy: 'smoothed',
      });
      setItems(res.data.items || []);
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && query.trim().length >= 20) {
      onSearch();
    }
  };

  const handleRefineDescription = () => {
    if (query.trim().length < 10) {
      setError('Please provide a longer description before refining (minimum 10 characters).');
      return;
    }
    setShowRefinement(true);
  };

  const handleAutoSearch = async (refinedDescription: string) => {
    setQuery(refinedDescription);
    setShowRefinement(false);
    
    // Automatically trigger search with the refined description
    setError(null);
    setLoading(true);
    setItems([]);
    
    try {
      const res = await api.post('/recommendations/influencers', {
        brand_desc: refinedDescription.trim(),
        top_k: 12,
        strategy: 'smoothed',
      });
      setItems(res.data.items || []);
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRefinement = () => {
    setShowRefinement(false);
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
        <Box sx={{ textAlign: 'center', mb: 8, animation: 'fadeIn 0.8s ease-out' }}>
          <Typography
            variant="h2"
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 'bold',
              fontSize: { xs: '2.5rem', md: '3.5rem' },
              mb: 3,
            }}
          >
            Find Perfect Influencers
          </Typography>
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{
              maxWidth: 800,
              mx: 'auto',
              lineHeight: 1.6,
              animation: 'fadeIn 0.8s ease-out 0.2s both',
            }}
          >
            Describe your brand and campaign goals to discover the most relevant YouTube creators for collaboration
          </Typography>
        </Box>

        {/* Search Section */}
        <Paper
          elevation={themeMode === 'dark' ? 6 : 4}
          sx={{
            p: { xs: 4, md: 6 },
            mb: 6,
            borderRadius: 4,
            background: themeMode === 'dark'
              ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
            border: '1px solid',
            borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
            boxShadow: themeMode === 'dark'
              ? '0 20px 40px rgba(0, 0, 0, 0.2)'
              : '0 20px 40px rgba(0, 98, 255, 0.1)',
            animation: 'scaleIn 0.5s ease-out',
          }}
        >
          <Box sx={{ mb: 4 }}>
            <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
              Brand Description
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              placeholder="Example: We are a sustainable fashion brand targeting eco-conscious millennials. We want to collaborate with lifestyle influencers who share values around environmental responsibility, ethical fashion, and conscious living. Our products include organic cotton clothing, recycled accessories, and eco-friendly home goods..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                    borderWidth: '2px',
                  },
                }
              }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography
                variant="body2"
                sx={{
                  color: query.length < 20 ? 'error.main' : 'success.main',
                  fontWeight: 500,
                }}
              >
                {query.length}/20 characters minimum
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {query.length} characters
              </Typography>
            </Box>
            {query.length > 0 && query.length < 20 && (
              <LinearProgress
                variant="determinate"
                value={(query.length / 20) * 100}
                sx={{
                  mt: 1,
                  height: 4,
                  borderRadius: 2,
                  bgcolor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 2,
                    bgcolor: 'error.main',
                  }
                }}
              />
            )}
            {query.length >= 20 && (
              <LinearProgress
                variant="determinate"
                value={100}
                sx={{
                  mt: 1,
                  height: 4,
                  borderRadius: 2,
                  bgcolor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 2,
                    bgcolor: 'success.main',
                  }
                }}
              />
            )}
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Tooltip title="Refine your description with AI to get better matches">
              <Button
                variant="outlined"
                onClick={handleRefineDescription}
                disabled={loading || query.trim().length < 10}
                startIcon={<AutoFixHigh />}
                sx={{
                  py: 2,
                  px: 3,
                  textTransform: 'none',
                  fontSize: '1rem',
                  fontWeight: 600,
                  borderRadius: 2,
                  border: '2px solid',
                  borderColor: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                  color: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: themeMode === 'dark'
                      ? '0 8px 20px rgba(91, 141, 239, 0.3)'
                      : '0 8px 20px rgba(0, 98, 255, 0.2)',
                    borderColor: themeMode === 'dark' ? 'primary.main' : 'primary.dark',
                  },
                }}
              >
                Refine with AI
              </Button>
            </Tooltip>
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={onSearch}
              disabled={loading || query.trim().length < 20}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Search />}
              sx={{
                py: 2,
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
              {loading ? 'Finding Influencers...' : 'Find Influencers'}
            </Button>
          </Box>
        </Paper>

        {/* Results Section */}
        {error && (
          <Fade in={!!error}>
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
              icon={<Error />}
            >
              {error}
            </Alert>
          </Fade>
        )}

        {!loading && items.length === 0 && query.length === 0 && (
          <Paper
            elevation={0}
            sx={{
              p: 8,
              textAlign: 'center',
              background: themeMode === 'dark'
                ? 'rgba(28, 33, 70, 0.3)'
                : 'rgba(248, 250, 255, 0.5)',
              border: '1px solid',
              borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.1)' : 'rgba(0, 98, 255, 0.05)',
              borderRadius: 4,
            }}
          >
            <Search sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              No search yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Enter your brand description above to find relevant influencers.
            </Typography>
          </Paper>
        )}

        {!loading && items.length === 0 && query.length > 0 && (
          <Paper
            elevation={0}
            sx={{
              p: 8,
              textAlign: 'center',
              background: themeMode === 'dark'
                ? 'rgba(28, 33, 70, 0.3)'
                : 'rgba(248, 250, 255, 0.5)',
              border: '1px solid',
              borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.1)' : 'rgba(0, 98, 255, 0.05)',
              borderRadius: 4,
            }}
          >
            <TrendingUp sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              No results found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Try adjusting your description or search criteria.
            </Typography>
          </Paper>
        )}

        {items.length > 0 && (
          <Fade in={items.length > 0}>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  Recommended Influencers ({items.length})
                </Typography>
                <Chip
                  label="Sorted by relevance"
                  variant="outlined"
                  size="small"
                  sx={{
                    borderColor: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                    color: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                  }}
                />
              </Box>
              
              <Grid container spacing={3}>
                {items.map((item, index) => (
                  <Grid size={{ xs: 12, md: 6, lg: 4 }} key={item.channel_id}>
                    <Card
                      elevation={themeMode === 'dark' ? 4 : 2}
                      sx={{
                        height: '100%',
                        background: themeMode === 'dark'
                          ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                          : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                        border: '1px solid',
                        borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
                        borderRadius: 3,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: themeMode === 'dark'
                            ? '0 20px 40px rgba(0, 0, 0, 0.3)'
                            : '0 20px 40px rgba(0, 98, 255, 0.15)',
                        }
                      }}
                    >
                      <CardContent sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 3 }}>
                          <Box sx={{ flex: 1 }}>
                            <Typography
                              variant="h6"
                              sx={{
                                fontWeight: 600,
                                mb: 0.5,
                                lineHeight: 1.3,
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {item.title || 'Untitled Channel'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              #{index + 1} Match
                            </Typography>
                          </Box>
                          <Chip
                            label={`${(item.similarity * 100).toFixed(1)}% match`}
                            color="success"
                            size="small"
                            sx={{ fontWeight: 600 }}
                          />
                        </Box>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            mb: 3,
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {item.description || 'No description available'}
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                          <Paper
                            elevation={0}
                            sx={{
                              flex: 1,
                              p: 2,
                              textAlign: 'center',
                              background: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 98, 255, 0.05)',
                              borderRadius: 2,
                            }}
                          >
                            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                              {Math.round(Math.exp(item.subscriber_count)).toLocaleString()}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Person sx={{ fontSize: 14, mr: 0.5 }} />
                              Subscribers
                            </Typography>
                          </Paper>
                          <Paper
                            elevation={0}
                            sx={{
                              flex: 1,
                              p: 2,
                              textAlign: 'center',
                              background: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 98, 255, 0.05)',
                              borderRadius: 2,
                            }}
                          >
                            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                              {Math.round(Math.exp(item.view_count)).toLocaleString()}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Visibility sx={{ fontSize: 14, mr: 0.5 }} />
                              Views
                            </Typography>
                          </Paper>
                        </Box>

                        {item.topics && item.topics.length > 0 && (
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                              <Topic sx={{ fontSize: 14, mr: 0.5 }} />
                              Topics
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                              {item.topics.slice(0, 4).map((topic) => (
                                <Chip
                                  key={topic}
                                  label={topic}
                                  size="small"
                                  variant="outlined"
                                  sx={{
                                    fontSize: '0.75rem',
                                    height: 24,
                                    borderColor: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                                    color: themeMode === 'dark' ? 'primary.light' : 'primary.main',
                                  }}
                                />
                              ))}
                              {item.topics.length > 4 && (
                                <Chip
                                  label={`+${item.topics.length - 4} more`}
                                  size="small"
                                  variant="filled"
                                  sx={{
                                    fontSize: '0.75rem',
                                    height: 24,
                                    bgcolor: themeMode === 'dark' ? 'grey.700' : 'grey.200',
                                    color: themeMode === 'dark' ? 'grey.300' : 'grey.600',
                                  }}
                                />
                              )}
                            </Box>
                          </Box>
                        )}

                        {item.tags && item.tags.length > 0 && (
                          <Box sx={{ mb: 3 }}>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                              <Tag sx={{ fontSize: 14, mr: 0.5 }} />
                              Tags
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                              {item.tags.slice(0, 3).map((tag) => (
                                <Chip
                                  key={tag}
                                  label={tag}
                                  size="small"
                                  variant="filled"
                                  sx={{
                                    fontSize: '0.75rem',
                                    height: 24,
                                    bgcolor: themeMode === 'dark' ? 'secondary.dark' : 'secondary.light',
                                    color: themeMode === 'dark' ? 'secondary.light' : 'secondary.dark',
                                  }}
                                />
                              ))}
                              {item.tags.length > 3 && (
                                <Chip
                                  label={`+${item.tags.length - 3} more`}
                                  size="small"
                                  variant="filled"
                                  sx={{
                                    fontSize: '0.75rem',
                                    height: 24,
                                    bgcolor: themeMode === 'dark' ? 'grey.700' : 'grey.200',
                                    color: themeMode === 'dark' ? 'grey.300' : 'grey.600',
                                  }}
                                />
                              )}
                            </Box>
                          </Box>
                        )}

                        <Button
                          fullWidth
                          variant="contained"
                          startIcon={<CheckCircle />}
                          sx={{
                            textTransform: 'none',
                            fontWeight: 600,
                            borderRadius: 2,
                            background: themeMode === 'dark'
                              ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                              : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              transform: 'translateY(-1px)',
                            }
                          }}
                        >
                          View Channel Details
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Fade>
        )}
      </Container>

      {/* Product Description Refinement Dialog */}
      <Dialog
        open={showRefinement}
        onClose={handleCancelRefinement}
        maxWidth="md"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: 4,
            background: 'transparent',
            boxShadow: 'none',
          }
        }}
      >
        <DialogContent sx={{ p: 0, background: 'transparent' }}>
          <ProductDescriptionRefinement
            initialDescription={query}
            onAutoSearch={handleAutoSearch}
            onCancel={handleCancelRefinement}
          />
        </DialogContent>
      </Dialog>
    </Box>
  );
};