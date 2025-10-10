import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Eye,
  Users,
  Hash,
  CheckCircle,
  AlertCircle,
  Loader2,
  Bookmark,
  Trash2,
  RefreshCw,
  ArrowRight,
  Star,
  BarChart3,
  Sparkles,
  User,
  Users2,
  Crown,
  Zap,
  Heart,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeContext } from '../contexts/ThemeContext';
import api from '../services/api';
import { savedSearchService } from '../services/savedSearchService';
import type { SavedSearch } from '../services/savedSearchService';
import GroqService from '../services/groq';
import type { ClarifyingQuestion, QuestionResponse } from '../services/groq';
import { ActivityService } from '../services/activityService';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Spinner, ButtonSpinner, LoadingOverlay } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Sheet, SheetContent } from '@/components/ui/sheet';

type Item = {
  channel_id: string;
  title: string;
  description: string;
  similarity: number;
  subscriber_count: number;
  view_count: number;
  topics?: string[];
  tags?: string[];
  thumbnail_url?: string;
};

type SearchStep = 'initial' | 'questions' | 'tier-filter' | 'results';

type InfluencerTier = 'Nano-Influencer' | 'Micro-Influencer' | 'Mid-Tier Influencer' | 'Macro-Influencer' | 'Mega-Influencer';

type SearchFilters = {
  strategy: 'smoothed'; // Fixed to smoothed
  subscriberTier: InfluencerTier | null;
  topK: number; // Fixed to 10
};

export const SearchInfluencer: React.FC = () => {
  const navigate = useNavigate();
  const { theme: themeMode } = useThemeContext();
  
  // Main state
  const [currentStep, setCurrentStep] = useState<SearchStep>('initial');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  
  // Question flow state
  const [questions, setQuestions] = useState<ClarifyingQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  
  // Saved searches state
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [showSavedSearches, setShowSavedSearches] = useState(false);
  const [loadingSavedSearches, setLoadingSavedSearches] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [lastSavedSearchId, setLastSavedSearchId] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [savedInfluencers, setSavedInfluencers] = useState<Set<string>>(new Set());
  const [savingInfluencer, setSavingInfluencer] = useState<string | null>(null);
  
  // Filter state
  const [filters, setFilters] = useState<SearchFilters>({
    strategy: 'smoothed',
    subscriberTier: null,
    topK: 10,
  });

  const categoryColors = {
    product: '#FF6B6B',
    features: '#4ECDC4',
    benefits: '#45B7D1',
    audience: '#96CEB4',
    differentiators: '#FECA57',
  };

  const categoryIcons = {
    product: '🏷️',
    features: '⚡',
    benefits: '✨',
    audience: '👥',
    differentiators: '🎯',
  };

  // Subscriber tier definitions (in log1p format for API)
  const subscriberTiers = {
    'Nano-Influencer': { min: 0, max: Math.log1p(999), label: '1-999 subscribers', icon: User },
    'Micro-Influencer': { min: Math.log1p(1000), max: Math.log1p(49999), label: '1K-50K subscribers', icon: Users },
    'Mid-Tier Influencer': { min: Math.log1p(50000), max: Math.log1p(499999), label: '50K-500K subscribers', icon: Users2 },
    'Macro-Influencer': { min: Math.log1p(500000), max: Math.log1p(999999), label: '500K-1M subscribers', icon: Crown },
    'Mega-Influencer': { min: Math.log1p(1000000), max: Infinity, label: '1M+ subscribers', icon: Zap },
  };

  const handleInitialSearch = async () => {
    if (query.trim().length < 20) {
      setError('Please provide a longer description (minimum 20 characters).');
      return;
    }
    
    setError(null);
    setGeneratingQuestions(true);
    
    try {
      // Generate questions first
      const generatedQuestions = await GroqService.generateClarifyingQuestions(query.trim());
      
      // Always add target audience question as mandatory
      const targetAudienceQuestion: ClarifyingQuestion = {
        id: 'target_audience',
        question: 'Who is your target audience? (Please describe their age group, demographics, lifestyle, interests, and any other relevant characteristics)',
        category: 'audience'
      };
      
      const allQuestions = [targetAudienceQuestion, ...generatedQuestions];
      setQuestions(allQuestions);
      setCurrentQuestionIndex(0);
      setCurrentStep('questions');
    } catch (err: any) {
      setError(err.message || 'Failed to generate questions');
    } finally {
      setGeneratingQuestions(false);
    }
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // All questions answered, proceed to tier filter
      setCurrentStep('tier-filter');
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleFinalSearch = async () => {
    const questionResponses: QuestionResponse[] = questions
      .filter(q => answers[q.id]?.trim())
      .map(q => ({
        questionId: q.id,
        answer: answers[q.id],
      }));

    // Check if target audience question is answered
    const targetAudienceAnswer = answers['target_audience'];
    if (!targetAudienceAnswer?.trim()) {
      setError('Please provide information about your target audience before proceeding.');
      return;
    }

    if (questionResponses.length === 0) {
      setError('Please provide at least one answer before proceeding.');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      // Generate refined description
      const refinedDescription = await GroqService.generateRefinedDescription(
        query, 
        questionResponses
      );
      
      // Build search parameters with filters
      const searchParams: any = {
        brand_desc: refinedDescription.trim(),
        top_k: filters.topK,
        strategy: filters.strategy,
      };

      // Add subscriber tier filters
      if (filters.subscriberTier) {
        const tier = subscriberTiers[filters.subscriberTier];
        searchParams.min_subscribers = tier.min;
        if (tier.max !== Infinity) {
          searchParams.max_subscribers = tier.max;
        }
      }

      // Search for influencers
      const res = await api.post('/recommendations/influencers', searchParams);
      
      const searchResults = res.data.items || [];
      setItems(searchResults);
      setCurrentStep('results');
      
      // Auto-save the search
      await autoSaveSearch(searchResults, searchParams);
      
      // Log search activity
      await ActivityService.logSearchPerformed(
        query,
        searchResults.length,
        filters.strategy
      );
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChannelAnalysis = (channelId: string) => {
    // Log activity
    ActivityService.logInfluencerViewed(channelId, items.find(item => item.channel_id === channelId)?.title || 'Unknown Channel');
    navigate(`/brand/analyze-channel?channelId=${channelId}`);
  };

  const checkSavedStatus = async (channelId: string) => {
    try {
      const response = await api.get(`/saved-influencers/check/${channelId}`);
      return response.data.is_saved;
    } catch (error) {
      return false;
    }
  };

  const saveInfluencer = async (item: Item) => {
    try {
      setSavingInfluencer(item.channel_id);
      
      const influencerData = {
        channel_id: item.channel_id,
        channel_title: item.title,
        channel_description: item.description,
        thumbnail_url: item.thumbnail_url,
        subscriber_count: Math.exp(item.subscriber_count), // Convert from log1p
        view_count: Math.exp(item.view_count), // Convert from log1p
        topics: item.topics || [],
        tags: item.tags || [],
      };

      await api.post('/saved-influencers/', influencerData);
      
      setSavedInfluencers(prev => new Set([...prev, item.channel_id]));
      
      // Log activity
      await ActivityService.logInfluencerSaved(
        item.channel_id,
        item.title,
        Math.exp(item.subscriber_count)
      );
      
      toast.success(`${item.title} saved to favorites!`);
    } catch (error: any) {
      if (error.response?.status === 400 && error.response?.data?.detail === 'Influencer already saved') {
        toast.error('This influencer is already saved');
      } else {
        toast.error('Failed to save influencer');
      }
      console.error('Error saving influencer:', error);
    } finally {
      setSavingInfluencer(null);
    }
  };

  const removeInfluencer = async (item: Item) => {
    try {
      setSavingInfluencer(item.channel_id);
      
      await api.delete(`/saved-influencers/${item.channel_id}`);
      
      setSavedInfluencers(prev => {
        const newSet = new Set(prev);
        newSet.delete(item.channel_id);
        return newSet;
      });
      
      // Log activity
      await ActivityService.logInfluencerUnsaved(item.channel_id, item.title);
      
      toast.success(`${item.title} removed from favorites`);
    } catch (error: any) {
      toast.error('Failed to remove influencer');
      console.error('Error removing influencer:', error);
    } finally {
      setSavingInfluencer(null);
    }
  };

  // Check saved status for all items when they change
  useEffect(() => {
    if (items.length > 0) {
      const checkAllSavedStatus = async () => {
        const savedStatuses = await Promise.all(
          items.map(item => checkSavedStatus(item.channel_id))
        );
        
        const savedSet = new Set<string>();
        items.forEach((item, index) => {
          if (savedStatuses[index]) {
            savedSet.add(item.channel_id);
          }
        });
        
        setSavedInfluencers(savedSet);
      };
      
      checkAllSavedStatus();
    }
  }, [items]);

  // Auto-save search function
  const autoSaveSearch = async (searchResults: Item[], searchParams: any) => {
    if (searchResults.length === 0) return;

    setAutoSaving(true);
    try {
      const defaultName = query.length > 50 
        ? `${query.substring(0, 47)}...` 
        : query;
      
      const savedSearch = await savedSearchService.saveSearch({
        search_name: `Search: ${defaultName}`,
        brand_description: query,
        search_results: searchResults,
        search_params: searchParams
      });
      
      setLastSavedSearchId(savedSearch.id);
      await loadSavedSearches();
    } catch (e: any) {
      console.error('Failed to auto-save search:', e);
    } finally {
      setAutoSaving(false);
    }
  };

  // Saved searches functions
  const loadSavedSearches = async () => {
    setLoadingSavedSearches(true);
    try {
      const response = await savedSearchService.getSavedSearches();
      setSavedSearches(response.searches);
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Failed to load saved searches');
    } finally {
      setLoadingSavedSearches(false);
    }
  };

  const handleLoadSavedSearch = async (savedSearch: SavedSearch) => {
    setQuery(savedSearch.brand_description);
    setItems(savedSearch.search_results);
    setCurrentStep('results');
    setShowSavedSearches(false);
    setError(null);
    setLastSavedSearchId(savedSearch.id);
  };

  const handleDeleteSavedSearch = async (searchId: string) => {
    try {
      await savedSearchService.deleteSavedSearch(searchId);
      await loadSavedSearches();
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Failed to delete search');
    }
  };

  const handleRerunSavedSearch = async (searchId: string) => {
    try {
      const response = await savedSearchService.rerunSavedSearch(searchId);
      setItems(response.results);
      setCurrentStep('results');
      await loadSavedSearches();
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Failed to rerun search');
    }
  };

  const resetSearch = () => {
    setCurrentStep('initial');
    setQuery('');
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setItems([]);
    setError(null);
    setExpandedItems(new Set());
  };

  const toggleExpanded = (channelId: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(channelId)) {
        newSet.delete(channelId);
      } else {
        newSet.add(channelId);
      }
      return newSet;
    });
  };

  const handleTierSelection = (tier: InfluencerTier) => {
    setFilters(prev => ({ ...prev, subscriberTier: tier }));
    handleFinalSearch();
  };

  return (
    <LoadingOverlay isLoading={loading} text="Searching for perfect influencers...">
      <div className="min-h-screen relative overflow-hidden">
      {/* Background decoration */}
      <div
        className="absolute top-[10%] right-[5%] w-[40%] h-[60%] pointer-events-none z-0"
        style={{
          background: themeMode === 'dark'
            ? 'radial-gradient(circle, rgba(91, 141, 239, 0.08) 0%, rgba(91, 141, 239, 0) 70%)'
            : 'radial-gradient(circle, rgba(0, 98, 255, 0.04) 0%, rgba(0, 98, 255, 0) 70%)',
        }}
      />

      <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
        {/* Header Section - Only show on initial step */}
        {currentStep === 'initial' && (
          <motion.div 
            className="text-center mb-8"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.h1 
              className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
            >
              <span className="block mb-1">Find Perfect</span>
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 drop-shadow-2xl mb-1">
                Sri Lankan Influencers
              </span>
              <span className="block text-2xl md:text-3xl lg:text-4xl font-bold text-foreground/90">
                for Your Brand
              </span>
            </motion.h1>
            
            <motion.p 
              className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
            >
            Describe your brand and campaign goals to discover the most relevant YouTube creators for collaboration
            </motion.p>
          </motion.div>
        )}

        {/* Step Content */}
        <AnimatePresence mode="wait">
          {/* Initial Search Step */}
          {currentStep === 'initial' && (
            <motion.div
              key="initial"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.5 }}
            >
        <Card
                className="mb-6"
          style={{
            background: themeMode === 'dark'
              ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
            borderColor: themeMode === 'dark'
              ? 'rgba(91, 141, 239, 0.15)'
              : 'rgba(0, 98, 255, 0.08)',
            boxShadow: themeMode === 'dark'
              ? '0 20px 40px rgba(0, 0, 0, 0.2)'
              : '0 20px 40px rgba(0, 98, 255, 0.1)',
          }}
        >
          <CardContent className="p-6 md:p-12">
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-6">Brand Description</h3>
                    <Textarea
                className="w-full min-h-[120px] p-4 rounded-lg border-2 bg-background text-foreground resize-none transition-all duration-300 focus:outline-none focus:ring-2"
                style={{
                  borderColor: themeMode === 'dark'
                    ? 'rgba(91, 141, 239, 0.3)'
                    : 'rgba(0, 98, 255, 0.2)',
                }}
                placeholder="Example: We are a sustainable fashion brand targeting eco-conscious millennials. We want to collaborate with lifestyle influencers who share values around environmental responsibility, ethical fashion, and conscious living. Our products include organic cotton clothing, recycled accessories, and eco-friendly home goods..."
                value={query}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setQuery(e.target.value)}
              />
              <div className="flex justify-between items-center mt-4">
                <p
                  className={`text-sm font-medium ${
                    query.length < 20 ? 'text-red-500' : 'text-green-500'
                  }`}
                >
                  {query.length}/20 characters minimum
                </p>
                <p className="text-sm text-muted-foreground">
                  {query.length} characters
                </p>
              </div>
              {query.length > 0 && query.length < 20 && (
                <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-500 rounded-full transition-all duration-300"
                    style={{ width: `${(query.length / 20) * 100}%` }}
                  />
                </div>
              )}
              {query.length >= 20 && (
                <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full w-full" />
                </div>
              )}
            </div>

            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => {
                  setShowSavedSearches(true);
                  loadSavedSearches();
                }}
                className="py-6 px-6 text-base font-semibold rounded-lg border-2 transition-all hover:-translate-y-0.5"
                style={{
                  borderColor: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                  color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                }}
                      title="View your search history"
              >
                <Bookmark className="w-5 h-5 mr-2" />
                      Search History
              </Button>
              
              <Button
                className="flex-1 py-6 text-lg font-semibold rounded-lg transition-all hover:-translate-y-0.5"
                      onClick={handleInitialSearch}
                      disabled={generatingQuestions || query.trim().length < 20}
                style={{
                  background: themeMode === 'dark'
                    ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                    : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                  boxShadow: themeMode === 'dark'
                    ? '0 8px 20px rgba(91, 141, 239, 0.3)'
                    : '0 8px 20px rgba(0, 98, 255, 0.2)',
                }}
              >
                      {generatingQuestions ? (
                        <ButtonSpinner isLoading={true} loadingText="Finding Influencers..." />
                      ) : (
                        <>
                          <Search className="w-5 h-5 mr-2" />
                          Find Influencers
                        </>
                      )}
              </Button>
            </div>
          </CardContent>
        </Card>
            </motion.div>
          )}


          {/* Questions Step */}
          {currentStep === 'questions' && (
            <motion.div
              key="questions"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.5 }}
            >
          <Card
                className="mb-6"
            style={{
              background: themeMode === 'dark'
                    ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                    : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
              borderColor: themeMode === 'dark'
                    ? 'rgba(91, 141, 239, 0.15)'
                    : 'rgba(0, 98, 255, 0.08)',
              boxShadow: themeMode === 'dark'
                    ? '0 20px 40px rgba(0, 0, 0, 0.2)'
                    : '0 20px 40px rgba(0, 98, 255, 0.1)',
                }}
              >
                <CardContent className="p-6 md:p-12">
                  {/* Progress Bar */}
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-semibold">Refining Your Search</h3>
                      <span className="text-sm text-muted-foreground">
                        Question {currentQuestionIndex + 1} of {questions.length}
                      </span>
                    </div>
                    <Progress 
                      value={((currentQuestionIndex + 1) / questions.length) * 100} 
                      className="h-2"
                    />
                  </div>

                  {/* Current Question */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentQuestionIndex}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="mb-8">
                        <div className="flex items-start gap-4 mb-6">
                          <div className="text-3xl flex-shrink-0">
                            {categoryIcons[questions[currentQuestionIndex]?.category]}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-4">
                              <Badge 
                                className="text-xs"
            style={{
                                  backgroundColor: categoryColors[questions[currentQuestionIndex]?.category],
                                  color: 'white',
                                }}
                              >
                                {questions[currentQuestionIndex]?.category}
                              </Badge>
                            </div>
                            <h4 className="text-lg font-semibold mb-4">
                              {questions[currentQuestionIndex]?.question}
                            </h4>
                            <Textarea
                              className="w-full min-h-[100px] p-4 rounded-lg border-2 bg-background text-foreground resize-none transition-all duration-300 focus:outline-none focus:ring-2"
                              style={{
              borderColor: themeMode === 'dark'
                                  ? 'rgba(91, 141, 239, 0.3)'
                                  : 'rgba(0, 98, 255, 0.2)',
                              }}
                              placeholder="Your answer..."
                              value={answers[questions[currentQuestionIndex]?.id] || ''}
                              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleAnswerChange(questions[currentQuestionIndex]?.id, e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Navigation */}
                  <div className="flex gap-4">
                    <Button
                      variant="outline"
                      onClick={resetSearch}
                      className="py-3 px-6 text-base font-semibold rounded-lg border-2 transition-all hover:-translate-y-0.5"
                      style={{
                        borderColor: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                        color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                      }}
                    >
                      Start Over
                    </Button>
                    
                    <Button
                      variant="outline"
                      onClick={handlePreviousQuestion}
                      disabled={currentQuestionIndex === 0}
                      className="py-3 px-6 text-base font-semibold rounded-lg border-2 transition-all hover:-translate-y-0.5"
                      style={{
                        borderColor: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                        color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                      }}
                    >
                      Previous
                    </Button>
                    
                    <Button
                      className="flex-1 py-3 text-lg font-semibold rounded-lg transition-all hover:-translate-y-0.5"
                      onClick={handleNextQuestion}
                      disabled={loading || !answers[questions[currentQuestionIndex]?.id]?.trim()}
                      style={{
                        background: themeMode === 'dark'
                          ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                          : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                        boxShadow: themeMode === 'dark'
                          ? '0 8px 20px rgba(91, 141, 239, 0.3)'
                          : '0 8px 20px rgba(0, 98, 255, 0.2)',
                      }}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Finding Influencers...
                        </>
                      ) : currentQuestionIndex === questions.length - 1 ? (
                        <>
                          <Sparkles className="w-5 h-5 mr-2" />
                          Find Influencers
                        </>
                      ) : (
                        <>
                          <ArrowRight className="w-5 h-5 mr-2" />
                          Next Question
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
          </Card>
            </motion.div>
          )}

          {/* Tier Filter Step */}
          {currentStep === 'tier-filter' && (
            <motion.div
              key="tier-filter"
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
                            onClick={() => handleTierSelection(tier as InfluencerTier)}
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
                      onClick={() => {
                        setFilters(prev => ({ ...prev, subscriberTier: null }));
                        handleFinalSearch();
                      }}
                      className="px-8 py-3"
                    >
                      Skip - Show All Tiers
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Results Step */}
          {currentStep === 'results' && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.5 }}
            >
              <div className="mb-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-3xl md:text-4xl font-bold mb-2">
                      Recommended Influencers
              </h2>
                    <p className="text-lg text-muted-foreground">
                      {items.length} perfect matches found for your brand
                    </p>
                  </div>
              <div className="flex items-center gap-4">
                <Badge
                  variant="outline"
                  className="text-sm"
                  style={{
                    borderColor: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                    color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                  }}
                >
                  Sorted by relevance
                </Badge>
                
                {autoSaving ? (
                  <Badge
                    variant="outline"
                    className="text-sm"
                    style={{
                      borderColor: themeMode === 'dark' ? '#10B981' : '#059669',
                      color: themeMode === 'dark' ? '#10B981' : '#059669',
                    }}
                  >
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                    Auto-saving...
                  </Badge>
                ) : lastSavedSearchId ? (
                  <Badge
                    variant="outline"
                    className="text-sm"
                    style={{
                      borderColor: themeMode === 'dark' ? '#10B981' : '#059669',
                      color: themeMode === 'dark' ? '#10B981' : '#059669',
                    }}
                  >
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Auto-saved
                  </Badge>
                ) : null}
              </div>
            </div>

                <Button
                  variant="outline"
                  onClick={resetSearch}
                  className="mb-6"
                  style={{
                    borderColor: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                    color: themeMode === 'dark' ? '#5B8DEF' : '#0062FF',
                  }}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  New Search
                </Button>
              </div>

              {/* Results List */}
              <div className="space-y-4">
                {items.map((item, index) => {
                  const isTopThree = index < 3;
                  const isExpanded = expandedItems.has(item.channel_id);
                  return (
                    <motion.div
                  key={item.channel_id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                      <Card
                        className={`transition-all duration-300 hover:-translate-y-1 ${
                          isTopThree ? 'ring-2 ring-yellow-400/50 shadow-lg' : ''
                        }`}
                  style={{
                    background: themeMode === 'dark'
                      ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
                      : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
                          borderColor: isTopThree 
                            ? 'rgba(255, 193, 7, 0.3)'
                            : themeMode === 'dark'
                      ? 'rgba(91, 141, 239, 0.15)'
                      : 'rgba(0, 98, 255, 0.08)',
                          boxShadow: isTopThree
                            ? themeMode === 'dark'
                              ? '0 8px 25px rgba(255, 193, 7, 0.2)'
                              : '0 8px 25px rgba(255, 193, 7, 0.15)'
                            : themeMode === 'dark'
                      ? '0 4px 6px rgba(0, 0, 0, 0.3)'
                      : '0 2px 4px rgba(0, 0, 0, 0.1)',
                  }}
                >
                  <CardContent className="p-6">
                          {/* Main Content - Always Visible */}
                          <div className="flex items-center gap-4">
                            {/* Channel Thumbnail */}
                            <div className="flex-shrink-0">
                              <div className="w-16 h-16 rounded-xl overflow-hidden bg-muted">
                                <img 
                                  src={item.thumbnail_url || `https://yt3.ggpht.com/ytc/${item.channel_id}=s176-c-k-c0x00ffffff-no-rj`}
                                  alt={item.title}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.src = `https://yt3.ggpht.com/ytc/${item.channel_id}=s88-c-k-c0x00ffffff-no-rj`;
                                  }}
                                />
                              </div>
                            </div>

                            {/* Channel Name & Basic Info */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-xl font-bold text-foreground truncate">
                          {item.title || 'Untitled Channel'}
                        </h3>
                                {isTopThree && (
                                  <Badge className="bg-yellow-500 text-white font-bold px-2 py-1 text-xs">
                                    <Star className="w-3 h-3 mr-1" />
                                    Top {index + 1}
                                  </Badge>
                                )}
                      </div>
                              <div className="flex items-center gap-4">
                                <Badge className="font-semibold bg-green-500 text-white px-2 py-1 text-xs">
                        {(item.similarity * 100).toFixed(1)}% match
                      </Badge>
                                <span className="text-sm text-muted-foreground">
                                  #{index + 1} Match
                                </span>
                              </div>
                    </div>

                            {/* Statistics */}
                            <div className="flex gap-6">
                              <div className="text-center">
                                <div className="flex items-center gap-2 mb-1">
                                  <Users className="w-4 h-4 text-blue-500" />
                                  <p className="text-lg font-bold text-foreground">
                          {Math.round(Math.exp(item.subscriber_count)).toLocaleString()}
                        </p>
                                </div>
                                <p className="text-xs text-muted-foreground">Subscribers</p>
                              </div>
                              <div className="text-center">
                                <div className="flex items-center gap-2 mb-1">
                                  <Eye className="w-4 h-4 text-purple-500" />
                                  <p className="text-lg font-bold text-foreground">
                                    {Math.round(Math.exp(item.view_count)).toLocaleString()}
                        </p>
                      </div>
                                <p className="text-xs text-muted-foreground">Views</p>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleExpanded(item.channel_id);
                                }}
                                className="flex items-center gap-2"
                              >
                                <ArrowRight 
                                  className={`w-4 h-4 transition-transform duration-200 ${
                                    isExpanded ? 'rotate-90' : ''
                                  }`} 
                                />
                                {isExpanded ? 'Less' : 'More'}
                              </Button>
                              
                              {/* Save/Unsave Button */}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const isSaved = savedInfluencers.has(item.channel_id);
                                  if (isSaved) {
                                    removeInfluencer(item);
                                  } else {
                                    saveInfluencer(item);
                                  }
                                }}
                                disabled={savingInfluencer === item.channel_id}
                                className={`flex items-center gap-2 ${
                                  savedInfluencers.has(item.channel_id)
                                    ? 'text-red-500 border-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
                                    : 'text-green-500 border-green-500 hover:bg-green-50 dark:hover:bg-green-900/20'
                                }`}
                              >
                                {savingInfluencer === item.channel_id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Heart 
                                    className={`w-4 h-4 ${
                                      savedInfluencers.has(item.channel_id) ? 'fill-current' : ''
                                    }`} 
                                  />
                                )}
                                {savedInfluencers.has(item.channel_id) ? 'Saved' : 'Save'}
                              </Button>
                              
                              <Button
                                size="sm"
                                onClick={() => handleChannelAnalysis(item.channel_id)}
                                className="flex items-center gap-2"
                              >
                                <BarChart3 className="w-4 h-4" />
                                Analyze
                              </Button>
                            </div>
                    </div>

                          {/* Expanded Content */}
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.3 }}
                                className="overflow-hidden"
                              >
                                <div className="mt-6 pt-6 border-t border-border/50">
                                  {/* Description */}
                                  <div className="mb-6">
                                    <h4 className="text-sm font-semibold text-foreground mb-3">Description</h4>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                      {item.description || 'No description available'}
                                    </p>
                                  </div>

                                  {/* Topics */}
                    {item.topics && item.topics.length > 0 && (
                                    <div className="mb-6">
                                      <h4 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
                                        <Hash className="w-4 h-4" />
                          Topics
                                      </h4>
                        <div className="flex flex-wrap gap-2">
                                        {item.topics.map((topic) => (
                            <Badge
                              key={topic}
                              variant="outline"
                                            className="text-xs px-2 py-1"
                              style={{
                                borderColor: themeMode === 'dark'
                                  ? '#5B8DEF'
                                  : '#0062FF',
                                color: themeMode === 'dark'
                                  ? '#5B8DEF'
                                  : '#0062FF',
                              }}
                            >
                              {topic}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                                  {/* Tags */}
                    {item.tags && item.tags.length > 0 && (
                                    <div>
                                      <h4 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
                                        <Hash className="w-4 h-4" />
                                        Tags
                                      </h4>
                        <div className="flex flex-wrap gap-2">
                                        {item.tags.map((tag) => (
                            <Badge
                              key={tag}
                                            variant="secondary"
                                            className="text-xs px-2 py-1"
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                  </CardContent>
                </Card>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Alert */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Alert
              variant="destructive"
              className="mb-8 rounded-lg"
          style={{
                boxShadow: themeMode === 'dark'
                  ? '0 4px 12px rgba(255, 59, 59, 0.2)'
                  : '0 4px 12px rgba(255, 59, 59, 0.1)',
              }}
            >
              <AlertCircle className="h-5 w-5" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </motion.div>
        )}

      </div>

      {/* Saved Searches Sheet */}
      <Sheet open={showSavedSearches} onOpenChange={setShowSavedSearches}>
        <SheetContent
          side="right"
          className="w-[400px] sm:w-[540px] overflow-y-auto bg-background border-l"
          style={{
            backgroundColor: themeMode === 'dark' 
              ? 'rgba(15, 15, 23, 0.95)' 
              : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Search History</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={loadSavedSearches}
                disabled={loadingSavedSearches}
              >
                {loadingSavedSearches ? (
                  <ButtonSpinner isLoading={true} />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
              </Button>
            </div>

            {loadingSavedSearches ? (
              <div className="flex items-center justify-center py-8">
                <Spinner size="lg" variant="primary" />
                <span className="text-foreground ml-2">Loading saved searches...</span>
              </div>
            ) : savedSearches.length === 0 ? (
              <div className="text-center py-8">
                <Bookmark className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2 text-foreground">No search history</h3>
                <p className="text-sm text-muted-foreground">
                  Your searches are automatically saved here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {savedSearches.map((search) => (
                  <Card 
                    key={search.id} 
                    className="p-4 border-2"
                    style={{
                      backgroundColor: themeMode === 'dark' 
                        ? 'rgba(28, 33, 70, 0.8)' 
                        : 'rgba(248, 250, 255, 0.9)',
                      borderColor: themeMode === 'dark' 
                        ? 'rgba(91, 141, 239, 0.3)' 
                        : 'rgba(0, 98, 255, 0.2)',
                      backdropFilter: 'blur(5px)',
                    }}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <h3 className="font-semibold text-lg">{search.search_name}</h3>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRerunSavedSearch(search.id)}
                            title="Rerun this search"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteSavedSearch(search.id)}
                            title="Delete this search"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {search.brand_description}
                      </p>
                      
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{search.search_results.length} results</span>
                        <span>{new Date(search.created_at).toLocaleDateString()}</span>
                      </div>
                      
                      <Button
                        className="w-full"
                        onClick={() => handleLoadSavedSearch(search)}
                        style={{
                          background: themeMode === 'dark'
                            ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                            : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                        }}
                      >
                        Load Search
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
      </div>
    </LoadingOverlay>
  );
};