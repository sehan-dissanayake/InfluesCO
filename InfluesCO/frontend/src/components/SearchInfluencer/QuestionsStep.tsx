import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { useThemeContext } from '../../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import type { ClarifyingQuestion } from '../../services/groq';

interface QuestionsStepProps {
  questions: ClarifyingQuestion[];
  currentQuestionIndex: number;
  answers: Record<string, string>;
  loading: boolean;
  onAnswerChange: (questionId: string, answer: string) => void;
  onNextQuestion: () => void;
  onPreviousQuestion: () => void;
  onResetSearch: () => void;
}

export const QuestionsStep: React.FC<QuestionsStepProps> = ({
  questions,
  currentQuestionIndex,
  answers,
  loading,
  onAnswerChange,
  onNextQuestion,
  onPreviousQuestion,
  onResetSearch,
}) => {
  const { theme: themeMode } = useThemeContext();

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

  return (
    <motion.div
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
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onAnswerChange(questions[currentQuestionIndex]?.id, e.target.value)}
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
              onClick={onResetSearch}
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
              onClick={onPreviousQuestion}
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
              onClick={onNextQuestion}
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
  );
};
