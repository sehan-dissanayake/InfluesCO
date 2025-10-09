import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Target,
  TrendingUp,
  ThumbsUp,
  ArrowRight,
  BarChart,
  Play,
  Zap,
  Shield,
  Users,
  Star,
  ChevronRight,
  Brain,
  Eye,
  Award,
  Clock,
  DollarSign,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { motion, useScroll, useTransform } from 'framer-motion';

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Channel Intelligence',
    description: 'Advanced machine learning algorithms analyze 50+ metrics across Sri Lankan YouTube creators, delivering unprecedented insights into audience behavior, content performance, and growth trajectories.',
    gradient: 'from-blue-500/20 via-cyan-500/20 to-teal-500/20',
    iconGradient: 'from-blue-500 to-cyan-500',
    borderColor: 'border-blue-500/30',
    stats: { value: '50+', label: 'Metrics Analyzed' }
  },
  {
    icon: TrendingUp,
    title: 'Predictive Growth Engine',
    description: 'Our proprietary forecasting model predicts subscriber and view growth with 94.2% accuracy, helping you identify rising stars before they peak and maximize campaign ROI.',
    gradient: 'from-purple-500/20 via-violet-500/20 to-fuchsia-500/20',
    iconGradient: 'from-purple-500 to-violet-500',
    borderColor: 'border-purple-500/30',
    stats: { value: '94.2%', label: 'Accuracy Rate' }
  },
  {
    icon: Eye,
    title: 'Lookalike Discovery',
    description: 'Find creators with similar audiences using advanced clustering algorithms that analyze content patterns, engagement behaviors, and demographic overlaps specific to Sri Lanka.',
    gradient: 'from-emerald-500/20 via-green-500/20 to-lime-500/20',
    iconGradient: 'from-emerald-500 to-green-500',
    borderColor: 'border-emerald-500/30',
    stats: { value: '1000+', label: 'Creators Mapped' }
  },
];

const stats = [
  { 
    value: '1,247', 
    label: 'Sri Lankan Creators', 
    icon: Users,
    trend: '+12%',
    description: 'Active creators analyzed'
  },
  { 
    value: '94.2%', 
    label: 'Prediction Accuracy', 
    icon: Award,
    trend: '+2.1%',
    description: 'Growth forecast precision'
  },
  { 
    value: 'LKR 2,500', 
    label: 'Pro Plan Monthly', 
    icon: DollarSign,
    trend: 'Best Value',
    description: 'Unlimited access & insights'
  },
];

const testimonials = [
  {
    quote: "InfluesCO transformed how we discover Sri Lankan creators. The AI insights helped us identify rising talent before competitors, resulting in 340% higher engagement rates.",
    author: "Priya Wickramasinghe",
    position: "Head of Marketing",
    company: "Colombo Fashion Co.",
    avatar: "/avatars/priya.jpg",
    rating: 5,
    verified: true,
    results: "340% higher engagement"
  },
  {
    quote: "The predictive analytics are game-changing. We can forecast campaign performance and make data-driven decisions that consistently outperform our previous strategies.",
    author: "Kamal Fernando",
    position: "Brand Director",
    company: "TechLanka Solutions",
    avatar: "/avatars/kamal.jpg",
    rating: 5,
    verified: true,
    results: "67% better ROI"
  },
  {
    quote: "Finally, a platform that understands the Sri Lankan creator ecosystem. The lookalike recommendations helped us find perfect brand matches we never would have discovered.",
    author: "Anjali Perera",
    position: "Digital Marketing Lead",
    company: "Island Beauty",
    avatar: "/avatars/anjali.jpg",
    rating: 5,
    verified: true,
    results: "89% match accuracy"
  }
];

const trustSignals = [
  { icon: Shield, text: "SOC 2 Compliant", subtext: "Enterprise Security" },
  { icon: Clock, text: "99.9% Uptime", subtext: "Reliable Service" },
  { icon: Users, text: "500+ Brands", subtext: "Trusted Platform" },
  { icon: Award, text: "Industry Leader", subtext: "Award Winning" }
];

const MotionCard = motion(Card);
const MotionButton = motion(Button);

export const Home: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -50]);
  
  // Vite-friendly asset URL for the hero video located next to this file
  const videoSrc = new URL('../../public/hero-video.mp4', import.meta.url).href;
  
  // Handle video playback
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.75; // Slightly slower for better visual effect
      videoRef.current.play().catch(err => {
        console.log("Autoplay prevented:", err);
      });
    }
  }, []);

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section with Video Background */}
      <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden">
        {/* Video Background */}
        <motion.video 
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover z-0"
          src={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          style={{ y }}
        >
          <source src={videoSrc} type="video/mp4" />
        </motion.video>
        
        {/* Sophisticated Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/60 to-black/40 z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent z-10" />
        
        {/* Animated Background Elements */}
        <div className="absolute inset-0 z-5">
          <motion.div 
            className="absolute top-20 right-20 w-96 h-96 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-3xl"
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div 
            className="absolute bottom-20 left-20 w-80 h-80 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 rounded-full blur-3xl"
            animate={{ 
              scale: [1.2, 1, 1.2],
              opacity: [0.4, 0.7, 0.4]
            }}
            transition={{ duration: 6, repeat: Infinity, delay: 2 }}
          />
        </div>
        
        {/* Hero Content */}
        <div className="container mx-auto px-6 max-w-7xl relative z-20">
          <motion.div 
            className="text-center max-w-5xl mx-auto"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            
            {/* Hero Headline */}
            <motion.h1 
              className="text-3xl md:text-4xl lg:text-5xl font-black mb-4 tracking-tight text-white leading-tight"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
            >
              <span className="block mb-1">Find the Perfect</span>
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 drop-shadow-2xl mb-1">
                Sri Lankan YouTubers
              </span>
              <span className="block text-2xl md:text-3xl lg:text-4xl font-bold text-white/90">
                for Your Brand
              </span>
            </motion.h1>
            
            {/* Hero Description */}
            <motion.p 
              className="text-base md:text-lg lg:text-xl text-white/80 mb-6 max-w-3xl mx-auto leading-relaxed font-light"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
            >
              Discover, analyze, and partner with Sri Lankan YouTube creators using AI-powered insights, 
              predictive analytics, and advanced audience matching technology.
            </motion.p>
            
            {/* CTA Buttons */}
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.7, ease: "easeOut" }}
            >
              <MotionButton 
                asChild 
                size="lg" 
                className="group relative text-base px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-2xl hover:shadow-blue-500/25 transition-all duration-300 overflow-hidden"
                whileHover={{ 
                  scale: 1.05,
                  boxShadow: "0 20px 40px rgba(59, 130, 246, 0.3)"
                }}
                whileTap={{ scale: 0.98 }}
              >
                <Link to="/brand/register" className="flex items-center gap-2 relative z-10">
                  <span>Start Free Trial</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                </Link>
              </MotionButton>
              
              <MotionButton 
                asChild 
                variant="outline"
                size="lg" 
                className="text-base px-8 py-4 rounded-xl border-white/30 bg-white/10 backdrop-blur-xl text-white font-semibold hover:bg-white/20 transition-all duration-300"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link to="/brand/search-influencer" className="flex items-center gap-2">
                  <Play className="w-4 h-4" />
                  <span>Watch Demo</span>
                </Link>
              </MotionButton>
            </motion.div>
            
            {/* Trust Indicators */}
            <motion.div 
              className="flex flex-wrap justify-center gap-6 mb-20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1 }}
            >
              {trustSignals.map((signal, index) => {
                const Icon = signal.icon;
                return (
                  <motion.div 
                    key={index}
                    className="flex items-center gap-2 text-white/70"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 1.1 + index * 0.1 }}
                  >
                    <Icon className="w-4 h-4 text-white/50" />
                    <div className="text-xs">
                      <div className="font-medium">{signal.text}</div>
                      <div className="text-xs text-white/50">{signal.subtext}</div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        </div>
        
        {/* Premium Scroll Indicator */}
        <motion.div 
          className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.5 }}
        >
          <motion.div 
            className="flex flex-col items-center gap-3"
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <div className="text-white/60 text-sm font-medium">Scroll to explore</div>
            <div className="w-6 h-10 rounded-full border-2 border-white/30 flex justify-center p-1">
              <motion.div 
                className="w-1 h-2 bg-white rounded-full"
                animate={{ y: [0, 20, 0] }}
                transition={{ repeat: Infinity, duration: 2, delay: 0.2 }}
              />
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Premium Features Section */}
      <section className="py-24 relative overflow-hidden">
        {/* Sophisticated Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/98 to-background/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.03),transparent_50%)]" />
        
        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-r from-emerald-500/5 to-cyan-500/5 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-6 max-w-7xl relative z-10">
          {/* Section Header */}
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            viewport={{ once: true }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <Badge 
                variant="outline" 
                className="px-6 py-2 text-sm font-medium border-primary/20 bg-primary/5 mb-8"
              >
                <Brain className="w-4 h-4 mr-2 text-primary" />
                Advanced AI Technology
            </Badge>
            </motion.div>
            
            <motion.h2 
              className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 tracking-tight"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              viewport={{ once: true }}
            >
              <span className="block text-foreground">Intelligent</span>
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600">
                Creator Discovery
              </span>
            </motion.h2>
            
            <motion.p 
              className="text-lg md:text-xl text-muted-foreground max-w-4xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              viewport={{ once: true }}
            >
              Harness the power of machine learning to discover, analyze, and predict the success of Sri Lankan YouTube creators with unprecedented accuracy.
            </motion.p>
          </motion.div>
          
          {/* Features Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <MotionCard 
                  key={index}
                  className={`group relative border ${feature.borderColor} bg-gradient-to-br ${feature.gradient} backdrop-blur-xl overflow-hidden hover:shadow-2xl transition-all duration-500`}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.15, ease: "easeOut" }}
                  viewport={{ once: true }}
                  whileHover={{ 
                    y: -8, 
                    scale: 1.02,
                    boxShadow: "0 25px 50px rgba(0,0,0,0.15)"
                  }}
                >
                  {/* Card Background Pattern */}
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <CardContent className="relative p-6">
                    {/* Icon Container */}
                    <motion.div 
                      className={`h-14 w-14 rounded-xl bg-gradient-to-br ${feature.iconGradient} flex items-center justify-center mb-4 shadow-lg`}
                      whileHover={{ rotate: 5, scale: 1.1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Icon className="h-7 w-7 text-white" />
                    </motion.div>
                    
                    {/* Stats Badge */}
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-4">
                      <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                      <span className="text-sm font-medium text-foreground">
                        {feature.stats.value} {feature.stats.label}
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-bold mb-3 text-foreground group-hover:text-primary transition-colors duration-300">
                      {feature.title}
                    </h3>
                    
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      {feature.description}
                    </p>
                    
                    {/* Learn More Link */}
                    <motion.div
                      className="flex items-center gap-2 text-primary font-medium group-hover:gap-3 transition-all duration-300"
                      whileHover={{ x: 4 }}
                    >
                      <span>Learn more</span>
                      <ChevronRight className="w-4 h-4" />
                    </motion.div>
                  </CardContent>
                </MotionCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Analytics Section */}
      <section className="py-24 relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        {/* Dynamic Background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(139,92,246,0.1),transparent_50%)]" />
        
        {/* Animated Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]" />
        
        {/* Floating Orbs */}
        <motion.div 
          className="absolute top-20 right-20 w-96 h-96 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full blur-3xl"
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div 
          className="absolute bottom-20 left-20 w-80 h-80 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 rounded-full blur-3xl"
          animate={{ 
            scale: [1.1, 1, 1.1],
            opacity: [0.4, 0.6, 0.4]
          }}
          transition={{ duration: 6, repeat: Infinity, delay: 2 }}
        />

        <div className="container mx-auto px-6 max-w-7xl relative z-10">
          <motion.div
            className="flex flex-col lg:flex-row items-center gap-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            {/* Content Side */}
            <div className="lg:w-1/2">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <Badge 
                  variant="outline" 
                  className="px-6 py-2 text-sm font-medium border-blue-500/30 bg-blue-500/10 mb-8 text-blue-400"
                >
                  <BarChart className="w-4 h-4 mr-2 text-blue-400" />
                  Real-Time Analytics
              </Badge>
              
                <h2 className="text-4xl md:text-5xl font-black mb-6 text-white leading-tight">
                  <span className="block">Predictive</span>
                  <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400">
                    Growth Analytics
                  </span>
              </h2>
              
                <p className="text-lg text-white/80 mb-8 leading-relaxed">
                  Our advanced AI models analyze 50+ metrics to forecast creator growth with 94.2% accuracy, 
                  giving you unprecedented insights into the Sri Lankan creator ecosystem.
                </p>
                
                {/* Feature List */}
                <div className="space-y-4 mb-8">
                  {[
                    { 
                      icon: TrendingUp, 
                      title: "Subscriber Growth Forecasting", 
                      desc: "94.2% accuracy rate",
                      color: "text-green-400"
                    },
                    { 
                      icon: Eye, 
                      title: "View Count Predictions", 
                      desc: "Custom time period analysis",
                      color: "text-blue-400"
                    },
                    { 
                      icon: Target, 
                      title: "Audience Demographics", 
                      desc: "Deep demographic insights",
                      color: "text-purple-400"
                    },
                    { 
                      icon: Brain, 
                      title: "Content Similarity Matching", 
                      desc: "AI-powered lookalike discovery",
                      color: "text-emerald-400"
                    }
                ].map((item, index) => (
                    <motion.div 
                    key={index} 
                      className="flex items-start gap-4 group"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                  >
                      <div className={`h-10 w-10 rounded-lg bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-600 flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                        <item.icon className={`h-5 w-5 ${item.color}`} />
                      </div>
                      <div>
                        <h4 className="text-base font-semibold text-white mb-1">{item.title}</h4>
                        <p className="text-white/60 text-sm">{item.desc}</p>
                    </div>
                    </motion.div>
                ))}
                </div>
              
              <MotionButton 
                asChild 
                size="lg" 
                  className="group bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold px-6 py-3 rounded-lg shadow-2xl"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                  <Link to="/brand/search-influencer" className="flex items-center gap-2">
                    <span>Explore Analytics</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                </Link>
              </MotionButton>
              </motion.div>
            </div>
            
            {/* Visualization Side */}
            <div className="lg:w-1/2">
              <motion.div 
                className="relative"
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                viewport={{ once: true }}
              >
                {/* Main Chart Container */}
                <div className="relative rounded-2xl border border-slate-700/50 bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl overflow-hidden p-6 shadow-2xl">
                  {/* Chart Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-white">Growth Predictions</h3>
                      <p className="text-white/60 text-sm">Next 6 months forecast</p>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30">
                      <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                      <span className="text-sm font-medium text-green-400">Live Data</span>
                    </div>
                  </div>
                  
                  {/* Mock Chart */}
                  <div className="relative h-48 mb-4">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl" />
                    <div className="relative h-full flex items-end justify-between px-4">
                      {[65, 72, 68, 85, 78, 92, 88, 95].map((height, index) => (
                        <motion.div
                          key={index}
                          className="w-8 bg-gradient-to-t from-blue-500 to-purple-500 rounded-t-lg relative group"
                          style={{ height: `${height}%` }}
                          initial={{ height: 0 }}
                          whileInView={{ height: `${height}%` }}
                          transition={{ duration: 0.8, delay: index * 0.1 }}
                          viewport={{ once: true }}
                        >
                          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-slate-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                            {height}K
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Chart Legend */}
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-blue-500" />
                      <span className="text-white/80">Predicted Growth</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-purple-500" />
                      <span className="text-white/80">Historical Data</span>
                    </div>
                  </div>
                  
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-3 mt-6">
                    <div className="bg-slate-700/30 rounded-lg p-3 border border-slate-600/30">
                      <div className="text-xl font-bold text-white">94.2%</div>
                      <div className="text-xs text-white/60">Accuracy Rate</div>
                    </div>
                    <div className="bg-slate-700/30 rounded-lg p-3 border border-slate-600/30">
                      <div className="text-xl font-bold text-white">1,247</div>
                      <div className="text-xs text-white/60">Channels Analyzed</div>
                    </div>
                  </div>
                </div>
                
                {/* Floating Elements */}
                <motion.div 
                  className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-xl"
                  animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.6, 0.3]
                  }}
                  transition={{ duration: 4, repeat: Infinity }}
                />
                <motion.div 
                  className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 rounded-full blur-xl"
                  animate={{ 
                    scale: [1.2, 1, 1.2],
                    opacity: [0.4, 0.7, 0.4]
                  }}
                  transition={{ duration: 5, repeat: Infinity, delay: 1 }}
                />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Premium Stats Section */}
      <section className="py-32 relative overflow-hidden bg-gradient-to-b from-background to-background/95">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.02),transparent_70%)]" />
        
        <div className="container mx-auto px-6 max-w-7xl">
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
                'from-blue-500/10 via-cyan-500/10 to-teal-500/10',
                'from-purple-500/10 via-violet-500/10 to-fuchsia-500/10',
                'from-emerald-500/10 via-green-500/10 to-lime-500/10'
              ];
              const iconBgs = [
                'bg-gradient-to-br from-blue-500/20 to-cyan-500/20',
                'bg-gradient-to-br from-purple-500/20 to-violet-500/20',
                'bg-gradient-to-br from-emerald-500/20 to-green-500/20'
              ];
              const iconColors = [
                'text-blue-500',
                'text-purple-500',
                'text-emerald-500'
              ];
              const borderColors = [
                'border-blue-500/20',
                'border-purple-500/20',
                'border-emerald-500/20'
              ];
              return (
                <motion.div
                  key={index}
                  className={`group relative text-center p-8 rounded-3xl border ${borderColors[index]} bg-gradient-to-br ${gradients[index]} backdrop-blur-xl hover:shadow-2xl transition-all duration-500 overflow-hidden`}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.15 }}
                  viewport={{ once: true }}
                  whileHover={{ 
                    y: -8, 
                    scale: 1.02,
                    boxShadow: "0 25px 50px rgba(0,0,0,0.1)"
                  }}
                >
                  {/* Background Pattern */}
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <div className="relative z-10">
                    {/* Icon */}
                    <motion.div 
                      className={`w-20 h-20 mx-auto rounded-2xl ${iconBgs[index]} border ${borderColors[index]} flex items-center justify-center mb-6 shadow-lg`}
                      whileHover={{ rotate: 5, scale: 1.1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Icon className={`w-10 h-10 ${iconColors[index]}`} />
                    </motion.div>
                    
                    {/* Main Stat */}
                    <motion.h3 
                      className="text-5xl font-black mb-2 text-foreground"
                      initial={{ scale: 0.8 }}
                      whileInView={{ scale: 1 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      viewport={{ once: true }}
                    >
                      {stat.value}
                    </motion.h3>
                    
                    {/* Label */}
                    <p className="text-lg font-semibold text-foreground mb-2">{stat.label}</p>
                    
                    {/* Description */}
                    <p className="text-sm text-muted-foreground mb-4">{stat.description}</p>
                    
                    {/* Trend Badge */}
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                      stat.trend.includes('+') ? 'bg-green-500/20 text-green-600 border border-green-500/30' :
                      stat.trend === 'Best Value' ? 'bg-blue-500/20 text-blue-600 border border-blue-500/30' :
                      'bg-purple-500/20 text-purple-600 border border-purple-500/30'
                    }`}>
                      <div className={`w-2 h-2 rounded-full ${
                        stat.trend.includes('+') ? 'bg-green-500' :
                        stat.trend === 'Best Value' ? 'bg-blue-500' :
                        'bg-purple-500'
                      }`} />
                      {stat.trend}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Premium Testimonials Section */}
      <section className="py-32 relative overflow-hidden bg-gradient-to-b from-background/95 to-background">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(139,92,246,0.03),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(59,130,246,0.03),transparent_50%)]" />
        
        <div className="container mx-auto px-6 max-w-7xl relative z-10">
          {/* Section Header */}
          <motion.div 
            className="text-center mb-20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <Badge 
                variant="outline" 
                className="px-6 py-2 text-sm font-medium border-primary/20 bg-primary/5 mb-8"
              >
              <ThumbsUp className="w-4 h-4 mr-2 text-primary" />
                Customer Success Stories
            </Badge>
            </motion.div>
            
            <motion.h2 
              className="text-5xl md:text-6xl lg:text-7xl font-black mb-8 tracking-tight"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              viewport={{ once: true }}
            >
              <span className="block text-foreground">Trusted by</span>
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600">
                Leading Brands
              </span>
            </motion.h2>
            
            <motion.p 
              className="text-xl md:text-2xl text-muted-foreground max-w-4xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              viewport={{ once: true }}
            >
              See how Sri Lankan businesses are transforming their influencer marketing with AI-powered insights and data-driven decisions.
            </motion.p>
          </motion.div>
          
          {/* Testimonials Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <MotionCard 
                key={index}
                className="group relative border border-primary/10 bg-card/80 backdrop-blur-xl overflow-hidden hover:shadow-2xl transition-all duration-500"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                viewport={{ once: true }}
                whileHover={{ 
                  y: -8, 
                  scale: 1.02,
                  boxShadow: "0 25px 50px rgba(0,0,0,0.15)"
                }}
              >
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.05),transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                <CardContent className="relative p-8">
                  {/* Rating */}
                  <div className="flex items-center gap-1 mb-6">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                    ))}
                    {testimonial.verified && (
                      <div className="ml-2 flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/20 border border-green-500/30">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-xs font-medium text-green-600">Verified</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Quote */}
                  <blockquote className="text-lg mb-6 italic text-foreground/90 leading-relaxed">
                    "{testimonial.quote}"
                  </blockquote>
                  
                  {/* Results Badge */}
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 mb-6">
                    <TrendingUp className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-semibold text-blue-600">{testimonial.results}</span>
                  </div>
                  
                  {/* Author */}
                  <div className="flex items-center">
                    <Avatar className="h-14 w-14 mr-4 border-2 border-primary/20">
                      <AvatarImage src={testimonial.avatar} alt={testimonial.author} />
                      <AvatarFallback className="text-lg font-semibold">
                        {testimonial.author.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-bold text-foreground">{testimonial.author}</h4>
                      <p className="text-sm text-muted-foreground">{testimonial.position}</p>
                      <p className="text-sm font-medium text-primary">{testimonial.company}</p>
                    </div>
                  </div>
                </CardContent>
              </MotionCard>
            ))}
          </div>
        </div>
      </section>

      {/* Premium CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="container mx-auto px-6 max-w-6xl">
          <motion.div 
            className="rounded-3xl overflow-hidden relative"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            {/* Sophisticated Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-emerald-600" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_70%)]" />
            
            {/* Animated Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:50px_50px]" />
            
            {/* Floating Orbs */}
            <motion.div 
              className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl"
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.6, 0.3]
              }}
              transition={{ duration: 8, repeat: Infinity }}
            />
            <motion.div 
              className="absolute bottom-0 left-0 w-80 h-80 bg-blue-300/20 rounded-full blur-3xl"
              animate={{ 
                scale: [1.2, 1, 1.2],
                opacity: [0.4, 0.7, 0.4]
              }}
              transition={{ duration: 6, repeat: Infinity, delay: 2 }}
            />
            
            <div className="relative z-10 p-12 md:p-20 text-center">
              {/* Header */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  viewport={{ once: true }}
                >
                  <Badge 
                    variant="outline" 
                    className="px-6 py-2 text-sm font-medium border-white/30 bg-white/10 backdrop-blur-xl text-white mb-8"
                  >
                    <Zap className="w-4 h-4 mr-2 text-yellow-400" />
                    Ready to Transform Your Marketing?
                  </Badge>
                </motion.div>
                
                <h2 className="text-5xl md:text-6xl lg:text-7xl font-black mb-8 text-white leading-tight">
                  <span className="block">Start Discovering</span>
                  <span className="block bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 via-white to-blue-300">
                    Perfect Creators
                  </span>
                  <span className="block text-4xl md:text-5xl lg:text-6xl font-bold text-white/90 mt-4">
                    Today
                  </span>
                </h2>
                
                <p className="text-xl md:text-2xl text-white/80 mb-12 max-w-4xl mx-auto leading-relaxed">
                  Join 500+ brands already using AI-powered insights to discover, analyze, and partner with Sri Lankan YouTube creators.
                </p>
              </motion.div>
              
              {/* CTA Buttons */}
              <motion.div 
                className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-12"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                viewport={{ once: true }}
              >
                <MotionButton 
                  asChild 
                  size="lg" 
                  className="group relative text-lg px-12 py-6 rounded-2xl bg-white text-blue-600 font-bold shadow-2xl hover:shadow-white/25 transition-all duration-300 overflow-hidden"
                  whileHover={{ 
                    scale: 1.05,
                    boxShadow: "0 20px 40px rgba(255,255,255,0.3)"
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link to="/brand/register" className="flex items-center gap-3 relative z-10">
                    <span>Start Free Trial</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                  </Link>
                </MotionButton>
                
                <MotionButton 
                  asChild 
                  variant="outline"
                  size="lg" 
                  className="group text-lg px-12 py-6 rounded-2xl border-white/30 bg-white/10 backdrop-blur-xl text-white font-bold hover:bg-white/20 transition-all duration-300"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link to="/brand/my-plan" className="flex items-center gap-3">
                    <DollarSign className="w-5 h-5" />
                    <span>View Pro Plan - LKR 2,500/mo</span>
                  </Link>
                </MotionButton>
              </motion.div>
              
              {/* Trust Indicators */}
              <motion.div 
                className="flex flex-wrap justify-center gap-8 mb-8"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                viewport={{ once: true }}
              >
                <div className="flex items-center gap-3 text-white/80">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-sm font-medium">Free Standard Plan</span>
                </div>
                <div className="flex items-center gap-3 text-white/80">
                  <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                  <span className="text-sm font-medium">No Credit Card Required</span>
                </div>
                <div className="flex items-center gap-3 text-white/80">
                  <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                  <span className="text-sm font-medium">Cancel Anytime</span>
                </div>
              </motion.div>
              
              {/* Final Message */}
              <motion.p 
                className="text-white/70 text-lg"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                viewport={{ once: true }}
              >
                Join the future of influencer marketing in Sri Lanka
              </motion.p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};