import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Target,
  Globe,
  TrendingUp,
  CheckCircle2,
  ThumbsUp,
  ArrowRight,
  Sparkles,
  Layers,
  GitBranchPlus,
  BarChart,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

const features = [
  {
    icon: Target,
    title: 'YouTube Channel Analysis',
    description: 'Comprehensive analysis of Sri Lankan YouTube creators including subscriber growth predictions, engagement metrics, and audience demographics to match your brand perfectly.',
  },
  {
    icon: Layers,
    title: 'Predictive Growth Modeling',
    description: 'AI-powered forecasting of subscriber and view count growth with 94% accuracy, helping you identify rising creators before they peak.',
  },
  {
    icon: Globe,
    title: 'Lookalike Channel Discovery',
    description: 'Find similar creators using advanced clustering algorithms that analyze content patterns, audience overlap, and engagement behaviors specific to the Sri Lankan market.',
  },
];

const stats = [
  { value: '1000+', label: 'Sri Lankan Creators', icon: TrendingUp },
  { value: '94%', label: 'Prediction Accuracy', icon: Sparkles },
  { value: 'LKR 2.5K', label: 'Pro Plan / Month', icon: GitBranchPlus },
];

const testimonials = [
  {
    quote: "Finding the right Sri Lankan YouTube creators was always a challenge. InfluesCO's AI-powered matching helped us discover authentic local talent that resonates with our audience.",
    author: "Priya Wickramasinghe",
    position: "Marketing Manager, Local Brand",
    avatar: "/avatars/priya.jpg"
  },
  {
    quote: "The predictive analytics feature is incredible. We can now forecast campaign performance and make data-driven decisions about which creators to partner with.",
    author: "Kamal Fernando",
    position: "Brand Director, E-commerce Company",
    avatar: "/avatars/kamal.jpg"
  }
];

const MotionCard = motion(Card);
const MotionButton = motion(Button);

export const Home: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  // Vite-friendly asset URL for the hero video located next to this file
  const videoSrc = new URL('./hero-video.mp4', import.meta.url).href;
  
  // Handle video playback
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.75; // Slightly slower for better visual effect
      videoRef.current.play().catch(err => {
        console.log("Autoplay prevented:", err);
      });
    }
  }, []);

  // Main homepage view for all users
  return (
    <div className="relative overflow-hidden">
      {/* Hero Section with Video Background */}
      <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden">
        {/* Video Background */}
        <video 
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover z-0"
          src={videoSrc}
          autoPlay
          muted
          loop
          playsInline
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
        
        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-background z-10" />
        
        {/* Hero Content */}
        <div className="container mx-auto px-4 max-w-7xl relative z-20">
          <motion.div 
            className="text-center max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div 
              className="inline-block mb-6"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Badge variant="outline" className="px-4 py-2 text-base border-primary/40 bg-black/40 backdrop-blur-md text-white">
                <Sparkles className="w-4 h-4 mr-2 text-primary" />
                AI-Powered Influencer Discovery
              </Badge>
            </motion.div>
            
            <motion.h1 
              className="text-5xl md:text-7xl font-bold mb-6 tracking-tight text-white"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.2 }}
            >
              Find the Perfect <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#00E5FF] via-[#007BFF] to-[#FF0000] drop-shadow-[0_0_10px_rgba(0,229,255,0.45)]">Sri Lankan</span> <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#00E5FF] via-[#007BFF] to-[#FF0000] drop-shadow-[0_0_10px_rgba(0,229,255,0.45)]">YouTubers</span> for Your Brand
            </motion.h1>
            
            <motion.p 
              className="text-xl md:text-2xl text-white/90 mb-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.4 }}
            >
              Data-driven platform to discover and analyze YouTube creators in Sri Lanka with AI-powered predictions and audience insights.
            </motion.p>
            
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <MotionButton 
                asChild 
                size="lg" 
                className="text-lg px-8 py-7 rounded-full bg-white text-primary hover:bg-white/90 font-semibold shadow-2xl"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link to="/brand/register" className="flex items-center gap-2">
                  Start Free Trial
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </MotionButton>
            </motion.div>
          </motion.div>
        </div>
        
        {/* Scroll indicator */}
        <motion.div 
          className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-20"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="w-8 h-14 rounded-full border-2 border-white/30 flex justify-center">
            <motion.div 
              className="w-2 h-2 bg-white rounded-full mt-2"
              animate={{ y: [0, 24, 0] }}
              transition={{ repeat: Infinity, duration: 2, delay: 0.2 }}
            />
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background/80 z-0" />
        <div className="absolute inset-0 bg-grid-pattern opacity-5 z-0" />
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Badge variant="outline" className="px-4 py-1 border-primary/30 mb-6">
              <Layers className="w-4 h-4 mr-2 text-primary" />
              Platform Features
            </Badge>
            
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              AI-Powered <span className="text-foreground drop-shadow-[0_2px_10px_rgba(59,130,246,0.3)]">YouTube Creator</span> Discovery
            </h2>
            
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Discover and analyze Sri Lankan YouTube creators with advanced AI predictions, content similarity matching, and comprehensive audience insights.
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              const gradients = [
                'from-blue-500/10 to-primary/10',
                'from-violet-500/10 to-purple-500/10',
                'from-cyan-500/10 to-blue-500/10'
              ];
              const iconColors = [
                'text-blue-500',
                'text-violet-500',
                'text-cyan-500'
              ];
              const borderColors = [
                'border-blue-500/20',
                'border-violet-500/20',
                'border-cyan-500/20'
              ];
              return (
                <MotionCard 
                  key={index}
                  className={`border ${borderColors[index]} bg-gradient-to-br ${gradients[index]} backdrop-blur-sm overflow-hidden hover:shadow-xl transition-all`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -5, scale: 1.02 }}
                >
                  <CardContent className="p-8">
                    <div className={`h-14 w-14 rounded-full bg-gradient-to-br ${gradients[index]} border ${borderColors[index]} flex items-center justify-center mb-6`}>
                      <Icon className={`h-7 w-7 ${iconColors[index]}`} />
                    </div>
                    
                    <h3 className="text-2xl font-bold mb-3">
                      {feature.title}
                    </h3>
                    
                    <p className="text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </MotionCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* Analytics Visualization Section */}
      <section className="py-24 bg-black/50 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-10 right-10 w-72 h-72 bg-primary/20 rounded-full filter blur-3xl opacity-20" />
          <div className="absolute bottom-10 left-10 w-80 h-80 bg-violet-500/20 rounded-full filter blur-3xl opacity-20" />
        </div>

        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <motion.div
            className="flex flex-col lg:flex-row items-center gap-12"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="lg:w-1/2">
              <Badge variant="outline" className="px-4 py-1 border-primary/30 mb-6 text-white">
                <BarChart className="w-4 h-4 mr-2 text-primary" />
                Data-Driven Insights
              </Badge>
              
              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                YouTube Channel <span className="text-white drop-shadow-[0_2px_10px_rgba(139,92,246,0.5)]">Growth Predictions</span>
              </h2>
              
              <p className="text-xl text-white/80 mb-8">
                Our AI analyzes historical data to forecast subscriber and view count growth, helping you identify trending creators and make informed partnership decisions.
              </p>
              
              <ul className="space-y-4 mb-8">
                {[
                  "Subscriber growth forecasting with 94% accuracy",
                  "View count predictions over custom time periods",
                  "Topic category and branding keyword analysis",
                  "Lookalike channel recommendations based on content similarity"
                ].map((item, index) => (
                  <motion.li 
                    key={index} 
                    className="flex items-center gap-3 text-white"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                  >
                    <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                    </div>
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>
              
              <MotionButton 
                asChild 
                size="lg" 
                className="rounded-full px-8"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link to="/brand/search-influencer">
                  Start Discovering Creators
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </MotionButton>
            </div>
            
            <div className="lg:w-1/2">
              <motion.div 
                className="relative rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 to-violet-500/5 backdrop-blur-sm overflow-hidden aspect-[4/3]"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <img 
                    src="/analytics-preview.png" 
                    alt="Analytics Preview" 
                    className="w-full h-full object-cover rounded-xl" 
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = `
                          <div class="flex flex-col items-center justify-center h-full text-white/60 p-12">
                            <svg class="w-24 h-24 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                            </svg>
                            <p class="text-lg font-medium">Analytics Dashboard Preview</p>
                            <p class="text-sm mt-2">Growth predictions and insights visualization</p>
                          </div>
                        `;
                      }
                    }}
                  />
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4 max-w-7xl">
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              const gradients = [
                'from-green-500/10 to-emerald-500/10',
                'from-blue-500/10 to-cyan-500/10',
                'from-purple-500/10 to-pink-500/10'
              ];
              const iconBgs = [
                'bg-gradient-to-br from-green-500/20 to-emerald-500/20',
                'bg-gradient-to-br from-blue-500/20 to-cyan-500/20',
                'bg-gradient-to-br from-purple-500/20 to-pink-500/20'
              ];
              const iconColors = [
                'text-green-500',
                'text-blue-500',
                'text-purple-500'
              ];
              const borderColors = [
                'border-green-500/20',
                'border-blue-500/20',
                'border-purple-500/20'
              ];
              return (
                <motion.div
                  key={index}
                  className={`text-center p-8 rounded-xl border ${borderColors[index]} bg-gradient-to-br ${gradients[index]} backdrop-blur-sm hover:shadow-xl transition-all`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -5, scale: 1.02 }}
                >
                  <div className={`w-16 h-16 mx-auto rounded-full ${iconBgs[index]} border ${borderColors[index]} flex items-center justify-center mb-4`}>
                    <Icon className={`w-8 h-8 ${iconColors[index]}`} />
                  </div>
                  <h3 className="text-4xl font-bold mb-2">{stat.value}</h3>
                  <p className="text-muted-foreground">{stat.label}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-gradient-to-b from-background to-background/80 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Badge variant="outline" className="px-4 py-1 border-primary/30 mb-6">
              <ThumbsUp className="w-4 h-4 mr-2 text-primary" />
              Customer Feedback
            </Badge>
            
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Trusted by <span className="text-foreground drop-shadow-[0_2px_10px_rgba(59,130,246,0.3)]">Sri Lankan Brands</span>
            </h2>
            
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              See how local businesses are discovering and partnering with Sri Lankan YouTube creators.
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {testimonials.map((testimonial, index) => (
              <MotionCard 
                key={index}
                className="border border-primary/10 bg-card/80 backdrop-blur-sm overflow-hidden hover:shadow-xl transition-all"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5, scale: 1.02 }}
              >
                <CardContent className="p-8">
                  <div className="mb-6">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className="inline-block w-5 h-5 text-yellow-400 fill-current mr-1" viewBox="0 0 24 24">
                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                      </svg>
                    ))}
                  </div>
                  
                  <p className="text-lg mb-6 italic text-foreground/80">"{testimonial.quote}"</p>
                  
                  <div className="flex items-center">
                    <Avatar className="h-12 w-12 mr-4 border border-primary/20">
                      <AvatarImage src={testimonial.avatar} alt={testimonial.author} />
                      <AvatarFallback>{testimonial.author.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-semibold">{testimonial.author}</h4>
                      <p className="text-sm text-muted-foreground">{testimonial.position}</p>
                    </div>
                  </div>
                </CardContent>
              </MotionCard>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div 
            className="rounded-3xl overflow-hidden relative"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            {/* Background with gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-violet-700/80" />
            <div className="absolute inset-0 bg-grid-pattern opacity-10" />
            
            {/* Glowing orbs */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full filter blur-3xl opacity-20" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-300 rounded-full filter blur-3xl opacity-20" />
            
            <div className="relative z-10 p-12 md:p-16 text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
              >
                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                  Ready to Find Your Perfect Sri Lankan YouTuber?
                </h2>
                
                <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto">
                  Start discovering and analyzing Sri Lankan YouTube creators today with AI-powered predictions and insights.
                </p>
              </motion.div>
              
              <motion.div 
                className="flex flex-col sm:flex-row gap-4 justify-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <MotionButton 
                  asChild 
                  size="lg" 
                  variant="secondary"
                  className="text-lg px-8 py-7 rounded-full bg-white text-primary hover:bg-white/90"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link to="/brand/register" className="flex items-center gap-2">
                    Get Started Free
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </MotionButton>
                
                <MotionButton 
                  asChild 
                  variant="outline" 
                  size="lg" 
                  className="text-lg px-8 py-7 rounded-full border-white text-white hover:bg-white/10"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link to="/brand/my-plan">
                    View Pro Plan - LKR 2,500/mo
                  </Link>
                </MotionButton>
              </motion.div>
              
              <motion.p 
                className="text-white/70 mt-6"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                viewport={{ once: true }}
              >
                Free Standard plan available • Upgrade anytime to Pro for advanced features
              </motion.p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};