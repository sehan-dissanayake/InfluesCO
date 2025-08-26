import React from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Button, 
  Grid, 
  Card, 
  CardContent, 
  CardMedia, 
  CardActions 
} from '@mui/material';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const navigate = useNavigate();

  const features = [
    {
      title: "Find Influencers",
      description: "Discover the perfect YouTube influencers for your brand campaigns in Sri Lanka",
      image: "https://via.placeholder.com/300x200?text=Influencer+Search"
    },
    {
      title: "Data-Driven Insights",
      description: "Analyze content, engagement metrics, and audience demographics",
      image: "https://via.placeholder.com/300x200?text=Data+Analytics"
    },
    {
      title: "Campaign Matching",
      description: "Get curated lists of influencers based on your campaign description",
      image: "https://via.placeholder.com/300x200?text=Campaign+Matching"
    }
  ];

  return (
    <Container maxWidth="lg">
      {/* Hero Section */}
      <Box sx={{ 
        textAlign: 'center', 
        py: 8,
        backgroundColor: 'background.paper',
        borderRadius: 2,
        mb: 6
      }}>
        <Typography variant="h2" component="h1" gutterBottom>
          Welcome to InfluesCO
        </Typography>
        <Typography variant="h5" component="p" gutterBottom sx={{ mb: 4 }}>
          The ultimate platform for finding the perfect YouTube influencers for your brand campaigns in Sri Lanka
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
          <Button 
            variant="contained" 
            size="large" 
            onClick={() => navigate('/register')}
          >
            Get Started
          </Button>
          <Button 
            variant="outlined" 
            size="large" 
            onClick={() => navigate('/brand/login')}
          >
            Login
          </Button>
        </Box>
      </Box>

      {/* Features Section */}
      <Box sx={{ mb: 6 }}>
        <Typography variant="h4" component="h2" align="center" gutterBottom>
          Why Choose InfluesCO?
        </Typography>
        <Grid container spacing={4} sx={{ mt: 2 }}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="200"
                  image={feature.image}
                  alt={feature.title}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography gutterBottom variant="h5" component="h3">
                    {feature.title}
                  </Typography>
                  <Typography>
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* How It Works Section */}
      <Box sx={{ 
        textAlign: 'center', 
        py: 6, 
        backgroundColor: 'background.paper',
        borderRadius: 2,
        mb: 6
      }}>
        <Typography variant="h4" component="h2" gutterBottom>
          How It Works
        </Typography>
        <Grid container spacing={4} sx={{ mt: 2 }}>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom>
              1. Register Your Brand
            </Typography>
            <Typography>
              Create an account and tell us about your brand
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom>
              2. Describe Your Campaign
            </Typography>
            <Typography>
              Input your campaign description and requirements
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom>
              3. Get Curated Influencers
            </Typography>
            <Typography>
              Receive a list of the most suitable influencers
            </Typography>
          </Grid>
        </Grid>
      </Box>

      {/* CTA Section */}
      <Box sx={{ textAlign: 'center', py: 6 }}>
        <Typography variant="h5" gutterBottom>
          Ready to find the perfect influencers for your brand?
        </Typography>
        <Button 
          variant="contained" 
          size="large" 
          onClick={() => navigate('/register')}
          sx={{ mt: 2 }}
        >
          Start Your Journey
        </Button>
      </Box>
    </Container>
  );
};

export default HomePage;