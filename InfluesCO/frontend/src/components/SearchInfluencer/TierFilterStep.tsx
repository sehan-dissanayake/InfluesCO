import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Users, Users2, Crown, Zap, Filter, ArrowRight, Sparkles, TrendingUp, Target, CheckCircle2, Info } from 'lucide-react';
import { useThemeContext } from '../../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

type InfluencerTier = 'Nano-Influencer' | 'Micro-Influencer' | 'Mid-Tier Influencer' | 'Macro-Influencer' | 'Mega-Influencer';

interface TierFilterStepProps {
  onTierSelection: (tier: InfluencerTier) => void;
  onSkipTierSelection: () => void;
}

export const TierFilterStep: React.FC<TierFilterStepProps> = ({
  onTierSelection,
  onSkipTierSelection,
}) => {
  const { theme: themeMode } = useThemeContext();
  const [hoveredTier, setHoveredTier] = useState<string | null>(null);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);

  // Subscriber tier definitions (in log1p format for API)
  const subscriberTiers = [
    { 
      id: 'Nano-Influencer', 
      min: 0, 
      max: Math.log1p(999), 
      label: '1-999', 
      description: 'Ideal for niche, authentic engagement',
      icon: User,
      gradient: 'from-blue-500/20 to-cyan-500/20',
      iconGradient: 'from-blue-500 to-cyan-500',
      borderColor: 'border-blue-500/30',
      hoverShadow: 'hover:shadow-blue-500/20',
      benefits: ['High engagement', 'Authentic connections', 'Cost-effective']
    },
    { 
      id: 'Micro-Influencer', 
      min: Math.log1p(1000), 
      max: Math.log1p(49999), 
      label: '1K-50K', 
      description: 'Perfect balance of reach and engagement',
      icon: Users,
      gradient: 'from-purple-500/20 to-pink-500/20',
      iconGradient: 'from-purple-500 to-pink-500',
      borderColor: 'border-purple-500/30',
      hoverShadow: 'hover:shadow-purple-500/20',
      benefits: ['Strong engagement', 'Growing audience', 'Affordable rates']
    },
    { 
      id: 'Mid-Tier Influencer', 
      min: Math.log1p(50000), 
      max: Math.log1p(499999), 
      label: '50K-500K', 
      description: 'Established creators with broad reach',
      icon: Users2,
      gradient: 'from-emerald-500/20 to-teal-500/20',
      iconGradient: 'from-emerald-500 to-teal-500',
      borderColor: 'border-emerald-500/30',
      hoverShadow: 'hover:shadow-emerald-500/20',
      benefits: ['Wide reach', 'Professional content', 'Proven track record']
    },
    { 
      id: 'Macro-Influencer', 
      min: Math.log1p(500000), 
      max: Math.log1p(999999), 
      label: '500K-1M', 
      description: 'Major influencers with massive impact',
      icon: Crown,
      gradient: 'from-yellow-500/20 to-orange-500/20',
      iconGradient: 'from-yellow-500 to-orange-500',
      borderColor: 'border-yellow-500/30',
      hoverShadow: 'hover:shadow-yellow-500/20',
      benefits: ['Massive reach', 'Brand authority', 'High production value']
    },
    { 
      id: 'Mega-Influencer', 
      min: Math.log1p(1000000), 
      max: Infinity, 
      label: '1M+', 
      description: 'Celebrity-level creators with viral potential',
      icon: Zap,
      gradient: 'from-red-500/20 to-rose-500/20',
      iconGradient: 'from-red-500 to-rose-500',
      borderColor: 'border-red-500/30',
      hoverShadow: 'hover:shadow-red-500/20',
      benefits: ['Maximum exposure', 'Viral potential', 'Brand prestige']
    },
  ];

  const handleTierClick = (tierId: string) => {
    setSelectedTier(tierId);
    setTimeout(() => {
      onTierSelection(tierId as InfluencerTier);
    }, 300);
  };

  return (
    <>
      {/* Premium Header */}
      <motion.div 
        className="text-center mb-12"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-6"
        >
          <Badge 
            variant="outline" 
            className="px-6 py-2 text-sm font-medium border-primary/20 bg-primary/5"
          >
            <Filter className="w-4 h-4 mr-2 text-primary" />
            Refine by Audience Size
          </Badge>
        </motion.div>

        <motion.h2 
          className="text-4xl md:text-5xl font-black mb-4 tracking-tight text-foreground"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          Choose Your Influencer Tier
        </motion.h2>

        <motion.p 
          className="text-lg text-muted-foreground max-w-3xl mx-auto mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          Select the subscriber range that aligns with your campaign goals and budget
        </motion.p>

        {/* Info Card */}
        <motion.div
          className="max-w-2xl mx-auto p-4 rounded-xl bg-primary/5 border border-primary/10 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="text-left">
              <h4 className="text-sm font-semibold text-foreground mb-1">Smart Filtering</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Choosing a tier helps us focus on creators within your preferred audience size range. You can also skip this step to see all matching influencers.
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Tier Cards Grid */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -40 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {subscriberTiers.map((tier, index) => {
            const IconComponent = tier.icon;
            const isHovered = hoveredTier === tier.id;
            const isSelected = selectedTier === tier.id;

            return (
              <motion.div
                key={tier.id}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileTap={{ scale: 0.98 }}
                onHoverStart={() => setHoveredTier(tier.id)}
                onHoverEnd={() => setHoveredTier(null)}
              >
                <Card
                  className={`cursor-pointer transition-all duration-300 overflow-hidden border-2 ${
                    isSelected ? tier.borderColor + ' ring-2 ring-offset-2' : tier.borderColor
                  } ${tier.hoverShadow} hover:shadow-2xl h-full`}
                  onClick={() => handleTierClick(tier.id)}
                  style={{
                    background: themeMode === 'dark'
                      ? 'linear-gradient(145deg, #0f172a 0%, #1e293b 100%)'
                      : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                    boxShadow: isSelected
                      ? themeMode === 'dark'
                        ? '0 20px 40px rgba(59, 130, 246, 0.3)'
                        : '0 20px 40px rgba(0, 98, 255, 0.2)'
                      : undefined
                  }}
                >
                  {/* Gradient Overlay */}
                  <div 
                    className={`absolute inset-0 bg-gradient-to-br ${tier.gradient} pointer-events-none z-0 transition-opacity duration-300 ${
                      isHovered ? 'opacity-100' : 'opacity-30'
                    }`}
                  />

                  <CardContent className="p-6 relative z-10 h-full flex flex-col">
                    {/* Icon */}
                    <div className="mb-4">
                      <motion.div 
                        className={`w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br ${tier.iconGradient} flex items-center justify-center shadow-lg`}
                        animate={{ 
                          rotate: isHovered ? 5 : 0,
                          scale: isHovered ? 1.1 : 1
                        }}
                        transition={{ duration: 0.3 }}
                      >
                        <IconComponent className="w-8 h-8 text-white" />
                      </motion.div>
                    </div>

                    {/* Tier Name */}
                    <h3 className="text-lg font-bold mb-2 text-foreground text-center">
                      {tier.id}
                    </h3>

                    {/* Subscriber Range */}
                    <div className="text-center mb-3">
                      <Badge variant="outline" className="font-mono text-xs">
                        {tier.label} subscribers
                      </Badge>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-muted-foreground text-center mb-4 leading-relaxed flex-1">
                      {tier.description}
                    </p>

                    {/* Benefits */}
                    <AnimatePresence>
                      {isHovered && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-1 border-t border-border/50 pt-3"
                        >
                          {tier.benefits.map((benefit, i) => (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.05 }}
                              className="flex items-center gap-2 text-xs"
                            >
                              <CheckCircle2 className="w-3 h-3 text-green-500 flex-shrink-0" />
                              <span className="text-muted-foreground">{benefit}</span>
                            </motion.div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Selection Indicator */}
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-3 right-3 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center"
                      >
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      </motion.div>
                    )}

                    {/* Click Hint */}
                    <motion.div
                      className="text-center mt-3"
                      animate={{ opacity: isHovered ? 1 : 0.5 }}
                    >
                      <span className="text-xs font-medium text-primary">
                        Click to select →
                      </span>
                    </motion.div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Skip Button */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Button
            variant="outline"
            onClick={onSkipTierSelection}
            className="px-8 py-6 text-base font-semibold rounded-xl border-2 transition-all hover:-translate-y-0.5 hover:shadow-lg group"
          >
            <TrendingUp className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
            Skip Filtering - Show All Tiers
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>

          <p className="text-xs text-muted-foreground mt-4 flex items-center justify-center gap-2">
            <Info className="w-3 h-3" />
            Skipping will show all influencers regardless of subscriber count
          </p>
        </motion.div>
      </motion.div>

    </>
  );
};
