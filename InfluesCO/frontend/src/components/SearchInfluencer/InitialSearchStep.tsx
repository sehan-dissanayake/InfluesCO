import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bookmark, Sparkles, Lightbulb, Target, Brain, CheckCircle2, AlertCircle, TrendingUp, Zap } from 'lucide-react';
import { useThemeContext } from '../../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { ButtonSpinner } from '@/components/ui/spinner';
import { Badge } from '@/components/ui/badge';

interface InitialSearchStepProps {
  query: string;
  setQuery: (query: string) => void;
  generatingQuestions: boolean;
  onSearch: () => void;
  onShowSavedSearches: () => void;
}

const EXAMPLE_QUERIES = [
  {
    icon: Target,
    label: "Fashion Brand",
    query: "We are a sustainable fashion brand targeting eco-conscious millennials. We want to collaborate with lifestyle influencers who share values around environmental responsibility, ethical fashion, and conscious living."
  },
  {
    icon: Brain,
    label: "Tech Startup",
    query: "We're a Sri Lankan tech startup developing AI-powered productivity tools for remote teams. Looking for tech reviewers and productivity enthusiasts with engaged audiences."
  },
  {
    icon: Sparkles,
    label: "Beauty Products",
    query: "Premium beauty and skincare brand focused on natural ingredients. Seeking beauty influencers who create detailed product reviews and tutorials for our target demographic."
  }
];

export const InitialSearchStep: React.FC<InitialSearchStepProps> = ({
  query,
  setQuery,
  generatingQuestions,
  onSearch,
  onShowSavedSearches,
}) => {
  const { theme: themeMode } = useThemeContext();
  
  const minLength = 20;
  const characterProgress = Math.min((query.length / minLength) * 100, 100);
  const isMinLengthMet = query.length >= minLength;

  const getValidationState = () => {
    if (query.length === 0) {
      return { message: 'Start describing your brand...', type: 'idle' as const, icon: null };
    } else if (query.length < minLength) {
      return { 
        message: `${minLength - query.length} more characters needed`, 
        type: 'warning' as const,
        icon: <AlertCircle className="w-4 h-4" />
      };
    } else {
      return { 
        message: 'Ready to find perfect influencers!', 
        type: 'success' as const,
        icon: <CheckCircle2 className="w-4 h-4" />
      };
    }
  };

  const validation = getValidationState();

  return (
    <>
      {/* Premium Header Section */}
      <motion.div 
        className="text-center mb-12"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -40 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-6"
        >
          <Badge 
            variant="outline" 
            className="px-6 py-2 text-sm font-medium border-primary/20 bg-primary/5 mb-6"
          >
            <Brain className="w-4 h-4 mr-2 text-primary" />
            AI-Powered Discovery
          </Badge>
        </motion.div>

        <motion.h1 
          className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 tracking-tight"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
        >
          <span className="block mb-2 text-foreground">Discover Perfect</span>
          <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600 drop-shadow-2xl mb-2">
            Sri Lankan Influencers
          </span>
          <span className="block text-2xl md:text-3xl lg:text-4xl font-bold text-foreground/90">
            for Your Brand
          </span>
        </motion.h1>
        
        <motion.p 
          className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
        >
          Describe your brand and campaign goals - our AI will ask clarifying questions to find the most relevant YouTube creators
        </motion.p>

        {/* Quick Stats */}
        <motion.div
          className="flex items-center justify-center gap-8 mt-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
        >
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">1,247</div>
            <div className="text-sm text-muted-foreground">Sri Lankan Creators</div>
          </div>
          <div className="h-8 w-px bg-border" />
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">94.2%</div>
            <div className="text-sm text-muted-foreground">Match Accuracy</div>
          </div>
          <div className="h-8 w-px bg-border" />
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">50+</div>
            <div className="text-sm text-muted-foreground">Metrics Analyzed</div>
          </div>
        </motion.div>
      </motion.div>

      {/* Advanced Search Form */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -40 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto"
      >
        <Card
          className="mb-6 overflow-hidden border-2 transition-all duration-300 hover:shadow-2xl"
          style={{
            background: themeMode === 'dark'
              ? 'linear-gradient(145deg, #0f172a 0%, #1e293b 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
            borderColor: themeMode === 'dark'
              ? 'rgba(59, 130, 246, 0.2)'
              : 'rgba(0, 98, 255, 0.1)',
            boxShadow: themeMode === 'dark'
              ? '0 25px 50px rgba(0, 0, 0, 0.3)'
              : '0 25px 50px rgba(0, 98, 255, 0.15)',
          }}
        >
          {/* Gradient Overlay */}
          <div 
            className="absolute inset-0 pointer-events-none z-0"
            style={{
              background: themeMode === 'dark'
                ? 'radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)'
                : 'radial-gradient(circle at 50% 0%, rgba(0, 98, 255, 0.05) 0%, transparent 50%)'
            }}
          />

          <CardContent className="p-8 md:p-12 relative z-10">
            {/* Search Tips Header */}
            <div className="flex items-start gap-4 mb-6 p-5 rounded-xl bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-emerald-500/10 border-2 border-blue-500/20">
              <Lightbulb className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-1">Pro Tips for Better Results</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Include your target audience, product categories, brand values, and campaign goals. The more specific you are, the better matches you'll get!
                </p>
              </div>
            </div>

            {/* Main Textarea */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  Brand & Campaign Description
                </label>
                <Badge variant="outline" className="text-xs">
                  <Zap className="w-3 h-3 mr-1" />
                  AI-Enhanced
                </Badge>
              </div>

              <div className="relative">
                <Textarea
                  className="w-full min-h-[180px] p-5 rounded-xl border-2 bg-background/50 text-foreground resize-none transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 text-base leading-relaxed"
                  placeholder="Example: We are a sustainable fashion brand targeting eco-conscious millennials aged 25-35. We want to collaborate with lifestyle influencers who share values around environmental responsibility, ethical fashion, and conscious living. Our products include organic cotton clothing, recycled accessories, and eco-friendly home goods. We're looking for creators with authentic engagement who create content about sustainable living, fashion hauls, and eco-friendly lifestyle tips..."
                  value={query}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setQuery(e.target.value)}
                />

                {/* Character count overlay */}
                <div className="absolute bottom-4 right-4 opacity-50 hover:opacity-100 transition-opacity">
                  <Badge variant="secondary" className="text-xs font-mono">
                    {query.length} chars
                  </Badge>
                </div>
              </div>

              {/* Validation & Progress */}
              <AnimatePresence>
                {query.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 space-y-3"
                  >
                    {/* Validation Message */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {validation.icon}
                        <span className={`text-sm font-medium ${
                          validation.type === 'success' ? 'text-green-500' :
                          validation.type === 'warning' ? 'text-yellow-500' :
                          'text-muted-foreground'
                        }`}>
                          {validation.message}
                        </span>
                      </div>
                      <span className={`text-xs font-mono ${
                        isMinLengthMet ? 'text-green-500' : 'text-muted-foreground'
                      }`}>
                        {query.length}/{minLength} min
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${characterProgress}%` }}
                        className={`h-full rounded-full transition-colors ${
                          isMinLengthMet ? 'bg-green-500' : 'bg-primary/50'
                        }`}
                      />
                    </div>

                    {/* Milestones */}
                    {isMinLengthMet && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-2 text-xs text-green-600 dark:text-green-400"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Great! Your description meets the minimum requirements</span>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Example Queries */}
            <div className="mb-8">
              <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-500" />
                Quick Start Examples
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {EXAMPLE_QUERIES.map((example, index) => {
                  const IconComponent = example.icon;
                  const gradients = [
                    { bg: 'from-blue-500/10 to-cyan-500/10', border: 'border-blue-500/30', icon: 'from-blue-500 to-cyan-500' },
                    { bg: 'from-purple-500/10 to-pink-500/10', border: 'border-purple-500/30', icon: 'from-purple-500 to-pink-500' },
                    { bg: 'from-emerald-500/10 to-teal-500/10', border: 'border-emerald-500/30', icon: 'from-emerald-500 to-teal-500' }
                  ];
                  const gradient = gradients[index % 3];
                  
                  return (
                    <motion.button
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 + index * 0.1 }}
                      whileHover={{ y: -4, scale: 1.02 }}
                      onClick={() => setQuery(example.query)}
                      className={`p-4 rounded-xl border-2 ${gradient.border} bg-gradient-to-br ${gradient.bg} hover:shadow-lg transition-all duration-200 text-left group`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`p-1.5 rounded-lg bg-gradient-to-br ${gradient.icon} shadow-md`}>
                          <IconComponent className="w-3.5 h-3.5 text-white" />
                        </div>
                        <span className="text-xs font-semibold text-foreground">{example.label}</span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {example.query.substring(0, 80)}...
                      </p>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                variant="outline"
                onClick={onShowSavedSearches}
                className="py-6 px-6 text-base font-semibold rounded-xl border-2 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                title="View your search history"
              >
                <Bookmark className="w-5 h-5 mr-2" />
                Search History
              </Button>
              
              <Button
                className="flex-1 py-6 text-lg font-semibold rounded-xl transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed group"
                onClick={onSearch}
                disabled={generatingQuestions || !isMinLengthMet}
                style={{
                  background: isMinLengthMet
                    ? themeMode === 'dark'
                      ? 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #10b981 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 50%, #10b981 100%)'
                    : themeMode === 'dark'
                      ? 'linear-gradient(135deg, #374151 0%, #4b5563 100%)'
                      : 'linear-gradient(135deg, #e5e7eb 0%, #d1d5db 100%)',
                  boxShadow: isMinLengthMet
                    ? themeMode === 'dark'
                      ? '0 10px 30px rgba(59, 130, 246, 0.3)'
                      : '0 10px 30px rgba(0, 98, 255, 0.25)'
                    : 'none',
                }}
              >
                {generatingQuestions ? (
                  <ButtonSpinner isLoading={true} loadingText="Preparing AI Questions..." />
                ) : (
                  <>
                    <Search className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                    Start AI Discovery
                    <TrendingUp className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </>
  );
};
