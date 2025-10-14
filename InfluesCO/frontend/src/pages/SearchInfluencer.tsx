import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Search, MessageCircle, Filter as FilterIcon, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeContext } from '../contexts/ThemeContext';
import api from '../services/api';
import { savedSearchService } from '../services/savedSearchService';
import type { SavedSearch } from '../services/savedSearchService';
import GeminiService from '../services/gemini';
import type { ClarifyingQuestion, QuestionResponse } from '../services/gemini';
import { ActivityService } from '../services/activityService';
import toast from 'react-hot-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LoadingOverlay } from '@/components/ui/spinner';
import { InitialSearchStep } from '../components/SearchInfluencer/InitialSearchStep';
import { QuestionsStep } from '../components/SearchInfluencer/QuestionsStep';
import { TierFilterStep } from '../components/SearchInfluencer/TierFilterStep';
import { ResultsStep } from '../components/SearchInfluencer/ResultsStep';
import { SavedSearchesSheet } from '../components/SearchInfluencer/SavedSearchesSheet';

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
  strategy: 'raw'; // Fixed to raw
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
    strategy: 'raw',
    subscriberTier: null,
    topK: 10,
  });

  // Subscriber tier definitions (raw values for channel_embeddings_v6)
  const subscriberTiers = {
    'Nano-Influencer': { min: 0, max: 999, label: '1-999 subscribers' },
    'Micro-Influencer': { min: 1000, max: 49999, label: '1K-50K subscribers' },
    'Mid-Tier Influencer': { min: 50000, max: 499999, label: '50K-500K subscribers' },
    'Macro-Influencer': { min: 500000, max: 999999, label: '500K-1M subscribers' },
    'Mega-Influencer': { min: 1000000, max: Infinity, label: '1M+ subscribers' },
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
      const generatedQuestions = await GeminiService.generateClarifyingQuestions(query.trim());
      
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
      const refinedDescription = await GeminiService.generateRefinedDescription(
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
      } else {
        // WORKAROUND: PostgreSQL/pgvector has a bug where ORDER BY distance fails without filters
        // Always add extremely wide range filters when no tier is selected
        searchParams.min_subscribers = 1000;
        searchParams.max_subscribers = 999999999;
        searchParams.min_views = 10000;
        searchParams.max_views = 999999999999;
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
        subscriber_count: item.subscriber_count, // channel_embeddings_v6 stores raw values
        view_count: item.view_count, // channel_embeddings_v6 stores raw values
        topics: item.topics || [],
        tags: item.tags || [],
      };

      await api.post('/saved-influencers/', influencerData);
      
      setSavedInfluencers(prev => new Set([...prev, item.channel_id]));
      
      // Log activity
      await ActivityService.logInfluencerSaved(
        item.channel_id,
        item.title,
        item.subscriber_count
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

  // Step metadata for breadcrumbs
  const stepInfo = {
    'initial': { label: 'Describe Brand', icon: Search, index: 1 },
    'questions': { label: 'Answer Questions', icon: MessageCircle, index: 2 },
    'tier-filter': { label: 'Choose Tier', icon: FilterIcon, index: 3 },
    'results': { label: 'View Results', icon: CheckCircle2, index: 4 },
  };

  const currentStepInfo = stepInfo[currentStep];
  const totalSteps = Object.keys(stepInfo).length;

  // Background colors for each step
  const stepBackgrounds = {
    'initial': themeMode === 'dark' 
      ? 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)'
      : 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
    'questions': themeMode === 'dark'
      ? 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)'
      : 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)',
    'tier-filter': themeMode === 'dark'
      ? 'linear-gradient(135deg, #064e3b 0%, #065f46 100%)'
      : 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
    'results': themeMode === 'dark'
      ? 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)'
      : 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
  };

  return (
    <LoadingOverlay isLoading={loading} text="Searching for perfect influencers...">
      <motion.div 
        className="min-h-screen relative overflow-hidden transition-all duration-700"
        style={{
          background: stepBackgrounds[currentStep]
        }}
        animate={{
          background: stepBackgrounds[currentStep]
        }}
        transition={{ duration: 0.7, ease: "easeInOut" }}
      >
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
        {/* Simplified Progress Bar */}
        {currentStep !== 'initial' && (
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground">
                Step {currentStepInfo.index} of {totalSteps}
              </span>
              <span className="text-xs font-medium text-primary">
                {Math.round((currentStepInfo.index / totalSteps) * 100)}% Complete
              </span>
            </div>
            
            {/* Progress Bar */}
            <div className="h-2 bg-muted/30 rounded-full overflow-hidden backdrop-blur-sm">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(currentStepInfo.index / totalSteps) * 100}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
          </motion.div>
        )}

        {/* Step Content */}
        <AnimatePresence mode="wait">
          {/* Initial Search Step */}
          {currentStep === 'initial' && (
              <InitialSearchStep
              key="initial"
                query={query}
                setQuery={setQuery}
                generatingQuestions={generatingQuestions}
                onSearch={handleInitialSearch}
                onShowSavedSearches={() => {
                  setShowSavedSearches(true);
                  loadSavedSearches();
                }}
              />
            )}

          {/* Questions Step */}
          {currentStep === 'questions' && (
              <QuestionsStep
              key="questions"
                questions={questions}
                currentQuestionIndex={currentQuestionIndex}
                answers={answers}
                loading={loading}
                onAnswerChange={handleAnswerChange}
                onNextQuestion={handleNextQuestion}
                onPreviousQuestion={handlePreviousQuestion}
                onResetSearch={resetSearch}
              />
          )}

          {/* Tier Filter Step */}
          {currentStep === 'tier-filter' && (
              <TierFilterStep
              key="tier-filter"
                onTierSelection={handleTierSelection}
                onSkipTierSelection={() => {
                        setFilters(prev => ({ ...prev, subscriberTier: null }));
                        handleFinalSearch();
                      }}
              />
          )}

          {/* Results Step */}
          {currentStep === 'results' && (
              <ResultsStep
              key="results"
                items={items}
                expandedItems={expandedItems}
                savedInfluencers={savedInfluencers}
                savingInfluencer={savingInfluencer}
                autoSaving={autoSaving}
                lastSavedSearchId={lastSavedSearchId}
                onToggleExpanded={toggleExpanded}
                onSaveInfluencer={saveInfluencer}
                onRemoveInfluencer={removeInfluencer}
                onChannelAnalysis={handleChannelAnalysis}
                onResetSearch={resetSearch}
              />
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

        {/* Saved Searches Sheet */}
        <SavedSearchesSheet
          showSavedSearches={showSavedSearches}
          setShowSavedSearches={setShowSavedSearches}
          savedSearches={savedSearches}
          loadingSavedSearches={loadingSavedSearches}
          onLoadSavedSearches={loadSavedSearches}
          onLoadSavedSearch={handleLoadSavedSearch}
          onDeleteSavedSearch={handleDeleteSavedSearch}
          onRerunSavedSearch={handleRerunSavedSearch}
        />
      </div>
      </motion.div>
    </LoadingOverlay>
  );
};