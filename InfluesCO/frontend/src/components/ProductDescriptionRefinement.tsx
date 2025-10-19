import React, { useState } from 'react';
import {
  Wand2,
  MessageCircle,
  AlertCircle,
  Lightbulb,
  Loader2,
} from 'lucide-react';
import { useThemeContext } from '../contexts/ThemeContext';
import GeminiService from '../services/gemini';
import type { ClarifyingQuestion, QuestionResponse } from '../services/gemini';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

interface ProductDescriptionRefinementProps {
  initialDescription: string;
  onAutoSearch: (description: string) => void;
  onCancel: () => void;
}

export const ProductDescriptionRefinement: React.FC<ProductDescriptionRefinementProps> = ({
  initialDescription,
  onAutoSearch,
  onCancel,
}) => {
  const { theme: themeMode} = useThemeContext();
  const [step, setStep] = useState(0); // 0: questions, 1: answers
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<ClarifyingQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [otherTexts, setOtherTexts] = useState<Record<string, string>>({});

  const steps = ['Generate Questions', 'Provide Answers'];

  // Helper to parse multiple answers (stored as comma-separated string)
  const getSelectedAnswers = (questionId: string): string[] => {
    const answer = answers[questionId] || '';
    return answer ? answer.split('|||').filter(a => a.trim()) : [];
  };

  // Helper to check if an answer is selected (for multi-select)
  const isAnswerSelected = (questionId: string, answerText: string): boolean => {
    const selected = getSelectedAnswers(questionId);
    return selected.includes(answerText);
  };

  // Helper to toggle answer selection (for multi-select)
  const toggleAnswer = (questionId: string, answerText: string) => {
    const selected = getSelectedAnswers(questionId);
    let newSelected: string[];
    
    if (selected.includes(answerText)) {
      // Remove answer
      newSelected = selected.filter(a => a !== answerText);
    } else {
      // Add answer
      newSelected = [...selected, answerText];
    }
    
    // Join with ||| separator (triple pipe to avoid conflicts with answer text)
    handleAnswerChange(questionId, newSelected.join('|||'));
  };

  const categoryColors = {
    product: '#FF6B6B',
    features: '#4ECDC4',
    benefits: '#45B7D1',
    audience: '#96CEB4',
    differentiators: '#FECA57',
    context: '#A78BFA',
  };

  const categoryIcons = {
    product: '🏷️',
    features: '⚡',
    benefits: '✨',
    audience: '👥',
    differentiators: '🎯',
    context: '💡',
  };

  React.useEffect(() => {
    if (step === 0) {
      generateQuestions();
    }
  }, []);

  const generateQuestions = async () => {
    console.log('=== REFINEMENT COMPONENT DEBUG ===');
    console.log('Initial description:', initialDescription);
    console.log('API configured:', GeminiService.isConfigured());
    
    if (!GeminiService.isConfigured()) {
      console.error('API not configured!');
      setError('Gemini API key is not configured. Please add VITE_GEMINI_API_KEY to your environment variables.');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      console.log('Calling GeminiService.generateClarifyingQuestions...');
      const generatedQuestions = await GeminiService.generateClarifyingQuestions(initialDescription);
      
      console.log('Questions generated successfully:', generatedQuestions);
      setQuestions(generatedQuestions);
      setStep(1);
    } catch (err: any) {
      console.error('Error in generateQuestions:', err);
      setError(err.message || 'Failed to generate questions');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const generateRefinedDescription = async () => {
    const questionResponses: QuestionResponse[] = questions
      .filter(q => answers[q.id]?.trim())
      .map(q => ({
        questionId: q.id,
        answer: answers[q.id],
      }));

    if (questionResponses.length === 0) {
      setError('Please provide at least one answer before proceeding.');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const description = await GeminiService.generateRefinedDescription(
        initialDescription, 
        questionResponses,
        questions
      );
      
      // Automatically send to backend for search instead of showing to user
      onAutoSearch(description);
    } catch (err: any) {
      setError(err.message || 'Failed to generate refined description');
      setLoading(false);
    }
  };

  const getAnsweredCount = () => {
    return Object.values(answers).filter(answer => answer.trim().length > 0).length;
  };

  return (
    <Card
      className="max-w-3xl mx-auto rounded-3xl shadow-2xl"
      style={{
        background: themeMode === 'dark'
          ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
          : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
        border: themeMode === 'dark' ? '1px solid rgba(91, 141, 239, 0.15)' : '1px solid rgba(0, 98, 255, 0.08)',
      }}
    >
      <CardContent className="p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <Wand2 className="w-12 h-12 mx-auto mb-4 text-blue-600" />
          <h2 className="text-3xl font-bold mb-3">
            Refine Your Product Description
          </h2>
          <p className="text-base text-gray-600 dark:text-gray-400">
            Let's create a more compelling and detailed description for better influencer matching
          </p>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-between mb-8 relative">
          {steps.map((label, index) => (
            <div key={label} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-colors ${
                    index <= step 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                  }`}
                >
                  {index + 1}
                </div>
                <span className={`text-sm mt-2 font-medium ${
                  index <= step 
                    ? 'text-blue-600' 
                    : 'text-gray-500'
                }`}>
                  {label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`h-0.5 flex-1 mx-4 ${
                  index < step 
                    ? 'bg-blue-600' 
                    : 'bg-gray-200 dark:bg-gray-700'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Error Display */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Step 0: Generating Questions */}
        {step === 0 && (
          <div className="text-center py-8">
            <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-blue-600" />
            <h3 className="text-xl font-semibold mb-2">
              Analyzing Your Product...
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Our AI is generating personalized questions to better understand your product
            </p>
          </div>
        )}

        {/* Step 1: Answer Questions */}
        {step === 1 && !loading && (
          <div className="animate-fadeIn">
            <div className="mb-6">
              <h3 className="text-xl font-semibold flex items-center gap-2 mb-2">
                <MessageCircle className="w-5 h-5" />
                Answer These Questions ({getAnsweredCount()}/{questions.length})
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Provide as much detail as possible to create the best description
              </p>
            </div>

            <div className="space-y-6 mb-8">
              {questions.map((question, index) => (
                <div
                  key={question.id}
                  className={`p-6 rounded-2xl border transition-all ${
                    answers[question.id]?.trim() 
                      ? 'border-green-500 bg-green-50 dark:bg-green-950/20' 
                      : 'border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-white/5'
                  }`}
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="text-2xl flex-shrink-0">
                      {categoryIcons[question.category]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-base">
                          Question {index + 1}
                        </span>
                        <Badge 
                          className="text-xs"
                          style={{
                            backgroundColor: categoryColors[question.category],
                            color: 'white',
                          }}
                        >
                          {question.category}
                        </Badge>
                      </div>
                      <p className="text-base mb-4">
                        {question.question}
                      </p>
                      
                      {/* Multiple Choice Options */}
                      <div className="space-y-2">
                        {question.choices.map((choice) => {
                          const isSelected = question.multipleAnswers 
                            ? isAnswerSelected(question.id, choice.text)
                            : answers[question.id] === choice.text;
                          
                          return (
                            <button
                              key={choice.id}
                              type="button"
                              onClick={() => {
                                if (question.multipleAnswers) {
                                  toggleAnswer(question.id, choice.text);
                                } else {
                                  handleAnswerChange(question.id, choice.text);
                                }
                              }}
                              className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all duration-200 ${
                                isSelected
                                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30 font-medium'
                                  : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                {/* Radio button for single answer, Checkbox for multiple */}
                                {question.multipleAnswers ? (
                                  // Checkbox
                                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 ${
                                    isSelected
                                      ? 'border-blue-500 bg-blue-500'
                                      : 'border-gray-300 dark:border-gray-600'
                                  }`}>
                                    {isSelected && (
                                      <svg
                                        className="w-3 h-3 text-white"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="3"
                                      >
                                        <polyline points="20 6 9 17 4 12" />
                                      </svg>
                                    )}
                                  </div>
                                ) : (
                                  // Radio button
                                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                                    isSelected
                                      ? 'border-blue-500 bg-blue-500'
                                      : 'border-gray-300 dark:border-gray-600'
                                  }`}>
                                    {isSelected && (
                                      <div className="w-2 h-2 rounded-full bg-white" />
                                    )}
                                  </div>
                                )}
                                <span className="text-sm">{choice.text}</span>
                              </div>
                            </button>
                          );
                        })}
                        
                        {/* "Other" option if enabled */}
                        {question.hasOther && (
                          <div className="mt-3">
                            <button
                              type="button"
                              onClick={() => {
                                const otherValue = otherTexts[question.id] || '';
                                if (otherValue.trim()) {
                                  handleAnswerChange(question.id, otherValue);
                                } else {
                                  // Just select "Other" to show the input
                                  handleAnswerChange(question.id, '__OTHER__');
                                }
                              }}
                              className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all duration-200 ${
                                answers[question.id] && !question.choices.find(c => c.text === answers[question.id])
                                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30 font-medium'
                                  : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                                  answers[question.id] && !question.choices.find(c => c.text === answers[question.id])
                                    ? 'border-blue-500 bg-blue-500'
                                    : 'border-gray-300 dark:border-gray-600'
                                }`}>
                                  {answers[question.id] && !question.choices.find(c => c.text === answers[question.id]) && (
                                    <div className="w-2 h-2 rounded-full bg-white" />
                                  )}
                                </div>
                                <span className="text-sm">Other</span>
                              </div>
                            </button>
                            
                            {/* Show text input when "Other" is selected */}
                            {answers[question.id] && !question.choices.find(c => c.text === answers[question.id]) && (
                              <div className="mt-2 ml-8">
                                <input
                                  type="text"
                                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  placeholder="Please specify..."
                                  value={otherTexts[question.id] || ''}
                                  onChange={(e) => {
                                    setOtherTexts(prev => ({
                                      ...prev,
                                      [question.id]: e.target.value,
                                    }));
                                    if (e.target.value.trim()) {
                                      handleAnswerChange(question.id, e.target.value);
                                    }
                                  }}
                                  autoFocus
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={onCancel}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={generateRefinedDescription}
                disabled={loading || getAnsweredCount() === 0}
                className="flex-1 gap-2"
                style={{
                  background: themeMode === 'dark'
                    ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                    : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Finding Influencers...
                  </>
                ) : (
                  <>
                    <Lightbulb className="w-5 h-5" />
                    Find Influencers
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Loading State for Step 1 to 2 */}
        {step === 1 && loading && (
          <div className="text-center py-8">
            <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-blue-600" />
            <h3 className="text-xl font-semibold mb-2">
              Finding Perfect Influencers...
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Our AI is creating an optimized description and searching for the best influencer matches
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProductDescriptionRefinement;