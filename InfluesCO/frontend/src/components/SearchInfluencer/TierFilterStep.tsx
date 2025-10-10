import React from 'react';
import { motion } from 'framer-motion';
import { User, Users, Users2, Crown, Zap } from 'lucide-react';
import { useThemeContext } from '../../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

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

  // Subscriber tier definitions (in log1p format for API)
  const subscriberTiers = {
    'Nano-Influencer': { min: 0, max: Math.log1p(999), label: '1-999 subscribers', icon: User },
    'Micro-Influencer': { min: Math.log1p(1000), max: Math.log1p(49999), label: '1K-50K subscribers', icon: Users },
    'Mid-Tier Influencer': { min: Math.log1p(50000), max: Math.log1p(499999), label: '50K-500K subscribers', icon: Users2 },
    'Macro-Influencer': { min: Math.log1p(500000), max: Math.log1p(999999), label: '500K-1M subscribers', icon: Crown },
    'Mega-Influencer': { min: Math.log1p(1000000), max: Infinity, label: '1M+ subscribers', icon: Zap },
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="max-w-4xl mx-auto">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">Choose Influencer Tier</h2>
            <p className="text-lg text-muted-foreground">
              Select the subscriber range that best fits your campaign goals
            </p>
          </div>

          <div className="flex justify-center gap-3">
            {Object.entries(subscriberTiers).map(([tier, info]) => {
              const IconComponent = info.icon;
              return (
                <motion.div
                  key={tier}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Card
                    className="cursor-pointer transition-all duration-300 hover:shadow-lg w-[160px]"
                    onClick={() => onTierSelection(tier as InfluencerTier)}
                    style={{
                      background: themeMode === 'dark'
                        ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                        : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                      borderColor: themeMode === 'dark'
                        ? 'rgba(91, 141, 239, 0.2)'
                        : 'rgba(0, 98, 255, 0.1)',
                    }}
                  >
                    <CardContent className="p-3 text-center">
                      <div className="mb-2">
                        <IconComponent className="w-6 h-6 mx-auto mb-1 text-blue-500" />
                        <h3 className="text-xs font-bold mb-1">{tier}</h3>
                        <p className="text-xs text-muted-foreground">{info.label}</p>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Click to select
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          <div className="text-center mt-8">
            <Button
              variant="outline"
              onClick={onSkipTierSelection}
              className="px-8 py-3"
            >
              Skip - Show All Tiers
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};
