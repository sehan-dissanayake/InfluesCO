import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  ArrowLeft,
  Sparkles, 
  Loader2, 
  Brain, 
  CheckCircle2,
  Circle,
  RotateCcw,
  ChevronRight,
  MessageCircle,
  Lightbulb,
  Zap,
  Package,
  Target,
  Users,
  TrendingUp
} from 'lucide-react';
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
    product: { bg: 'from-red-500/20 to-pink-500/20', text: 'text-red-500', border: 'border-red-500/30', badge: 'bg-red-500' },
    features: { bg: 'from-cyan-500/20 to-teal-500/20', text: 'text-cyan-500', border: 'border-cyan-500/30', badge: 'bg-cyan-500' },
    benefits: { bg: 'from-blue-500/20 to-indigo-500/20', text: 'text-blue-500', border: 'border-blue-500/30', badge: 'bg-blue-500' },
    audience: { bg: 'from-green-500/20 to-emerald-500/20', text: 'text-green-500', border: 'border-green-500/30', badge: 'bg-green-500' },
    differentiators: { bg: 'from-yellow-500/20 to-orange-500/20', text: 'text-yellow-500', border: 'border-yellow-500/30', badge: 'bg-yellow-500' },
  };

  const categoryIcons = {
    product: Package,
    features: Zap,
    benefits: Sparkles,
    audience: Users,
    differentiators: Target,
  };

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestion?.id] || '';
  const isAnswered = currentAnswer.trim().length > 0;
  const progressPercentage = ((currentQuestionIndex + 1) / questions.length) * 100;
  const answeredCount = Object.values(answers).filter(a => a.trim().length > 0).length;
  const currentColors = categoryColors[currentQuestion?.category] || categoryColors.product;

  return (
    <>
      {/* Premium Header with Progress */}
      <motion.div 
        className="text-center mb-8"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-4"
        >
          <Badge 
            variant="outline" 
            className="px-6 py-2 text-sm font-medium border-primary/20 bg-primary/5"
          >
            <Brain className="w-4 h-4 mr-2 text-primary" />
            Refining Your Search
          </Badge>
        </motion.div>

        <motion.h2 
          className="text-3xl md:text-4xl font-black mb-3 tracking-tight text-foreground"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          Help us find the perfect match
        </motion.h2>

        <motion.p 
          className="text-muted-foreground max-w-2xl mx-auto mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          Answer a few quick questions to refine your influencer recommendations
        </motion.p>

        {/* Progress Overview */}
        <motion.div
          className="max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">
                Question {currentQuestionIndex + 1} of {questions.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span className="text-sm font-medium text-muted-foreground">
                {answeredCount}/{questions.length} answered
              </span>
            </div>
          </div>
          
          <div className="relative h-3 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500 rounded-full"
              transition={{ duration: 0.5 }}
            />
          </div>

          {/* Question Progress Dots */}
          <div className="flex items-center justify-center gap-2 mt-4">
            {questions.map((_, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.6 + index * 0.05 }}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index < currentQuestionIndex 
                    ? 'w-8 bg-green-500' 
                    : index === currentQuestionIndex 
                      ? 'w-12 bg-primary'
                      : 'w-2 bg-muted-foreground/30'
                }`}
              />
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Question Card */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -40 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto"
      >
        <Card
          className={`mb-6 overflow-hidden border-2 transition-all duration-300 hover:shadow-2xl ${currentColors.border}`}
          style={{
            background: themeMode === 'dark'
              ? 'linear-gradient(145deg, #0f172a 0%, #1e293b 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
            boxShadow: themeMode === 'dark'
              ? '0 25px 50px rgba(0, 0, 0, 0.3)'
              : '0 25px 50px rgba(0, 98, 255, 0.15)',
          }}
        >
          {/* Gradient Overlay */}
          <div 
            className={`absolute inset-0 bg-gradient-to-br ${currentColors.bg} pointer-events-none z-0 opacity-50`}
          />

          <CardContent className="p-8 md:p-12 relative z-10">
            {/* Question Header */}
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
                    <motion.div 
                      className={`flex-shrink-0 p-4 rounded-2xl bg-gradient-to-br ${currentColors.bg} border-2 ${currentColors.border}`}
                      initial={{ rotate: -10, scale: 0.8 }}
                      animate={{ rotate: 0, scale: 1 }}
                      transition={{ type: "spring", stiffness: 200 }}
                    >
                      {React.createElement(categoryIcons[currentQuestion?.category], { className: `w-10 h-10 ${currentColors.text}` })}
                    </motion.div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <Badge 
                          className={`text-xs font-semibold ${currentColors.badge} text-white`}
                        >
                          {currentQuestion?.category}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          <Zap className="w-3 h-3 mr-1" />
                          AI Question
                        </Badge>
                      </div>
                      <h3 className="text-2xl font-bold mb-2 text-foreground leading-tight">
                        {currentQuestion?.question}
                      </h3>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Lightbulb className="w-4 h-4" />
                        Be specific to get better recommendations
                      </p>
                    </div>
                  </div>

                  {/* Answer Textarea */}
                  <div className="relative">
                    <Textarea
                      className="w-full min-h-[150px] p-5 rounded-xl border-2 bg-background/50 text-foreground resize-none transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 text-base leading-relaxed"
                      placeholder="Type your answer here... The more detail you provide, the better matches we can find."
                      value={currentAnswer}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onAnswerChange(currentQuestion?.id, e.target.value)}
                      autoFocus
                    />

                    {/* Character count */}
                    <div className="absolute bottom-4 right-4 opacity-50 hover:opacity-100 transition-opacity">
                      <Badge variant="secondary" className="text-xs font-mono">
                        {currentAnswer.length} chars
                      </Badge>
                    </div>
                  </div>

                  {/* Answer validation */}
                  <AnimatePresence>
                    {currentAnswer.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-3 flex items-center gap-2"
                      >
                        {isAnswered ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                            <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                              Great! Ready for next question
                            </span>
                          </>
                        ) : (
                          <>
                            <Circle className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">
                              Add more details for better results
                            </span>
                          </>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="outline"
                onClick={onResetSearch}
                className="py-4 px-5 text-sm font-semibold rounded-xl border-2 transition-all hover:-translate-y-0.5 hover:shadow-md group"
              >
                <RotateCcw className="w-4 h-4 mr-2 group-hover:rotate-180 transition-transform duration-500" />
                Start Over
              </Button>
              
              <Button
                variant="outline"
                onClick={onPreviousQuestion}
                disabled={currentQuestionIndex === 0}
                className="py-4 px-5 text-sm font-semibold rounded-xl border-2 transition-all hover:-translate-y-0.5 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                Previous
              </Button>
              
              <Button
                className="flex-1 py-4 px-6 text-base font-semibold rounded-xl transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed group"
                onClick={onNextQuestion}
                disabled={loading || !isAnswered}
                style={{
                  background: isAnswered
                    ? themeMode === 'dark'
                      ? 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #10b981 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 50%, #10b981 100%)'
                    : themeMode === 'dark'
                      ? 'linear-gradient(135deg, #374151 0%, #4b5563 100%)'
                      : 'linear-gradient(135deg, #e5e7eb 0%, #d1d5db 100%)',
                  boxShadow: isAnswered
                    ? themeMode === 'dark'
                      ? '0 10px 30px rgba(59, 130, 246, 0.3)'
                      : '0 10px 30px rgba(0, 98, 255, 0.25)'
                    : 'none',
                }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Finding Perfect Matches...
                  </>
                ) : currentQuestionIndex === questions.length - 1 ? (
                  <>
                    <Sparkles className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
                    Find Influencers
                    <Zap className="w-5 h-5 ml-2 group-hover:scale-110 transition-transform" />
                  </>
                ) : (
                  <>
                    Next Question
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </Button>
            </div>

            {/* Helper Info */}
            <motion.div
              className="mt-6 p-5 rounded-xl bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-orange-500/10 border-2 border-purple-500/20"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-1">Pro Tip</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {currentQuestionIndex === questions.length - 1 
                      ? "This is the last question! We'll use all your answers to find the most relevant influencers for your campaign."
                      : `${questions.length - currentQuestionIndex - 1} question${questions.length - currentQuestionIndex - 1 === 1 ? '' : 's'} remaining. Each answer helps us narrow down the perfect creators for you.`
                    }
                  </p>
                </div>
              </div>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </>
  );
};
