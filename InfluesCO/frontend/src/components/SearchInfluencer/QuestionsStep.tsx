import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  ArrowLeft,
  Sparkles, 
  Loader2, 
  CheckCircle2,
  RotateCcw,
  Lightbulb,
  Zap,
  Package,
  Target,
  Users
} from 'lucide-react';
import { useThemeContext } from '../../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { ClarifyingQuestion } from '../../services/gemini';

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
  const [otherTexts, setOtherTexts] = React.useState<Record<string, string>>({});

  // Debug logging
  React.useEffect(() => {
    console.log('QuestionsStep - questions:', questions);
    console.log('QuestionsStep - currentQuestionIndex:', currentQuestionIndex);
    console.log('QuestionsStep - currentQuestion:', questions[currentQuestionIndex]);
  }, [questions, currentQuestionIndex]);

  const categoryColors = {
    product: { bg: 'from-red-500/20 to-pink-500/20', text: 'text-red-500', border: 'border-red-500/30', badge: 'bg-red-500' },
    features: { bg: 'from-cyan-500/20 to-teal-500/20', text: 'text-cyan-500', border: 'border-cyan-500/30', badge: 'bg-cyan-500' },
    benefits: { bg: 'from-blue-500/20 to-indigo-500/20', text: 'text-blue-500', border: 'border-blue-500/30', badge: 'bg-blue-500' },
    audience: { bg: 'from-green-500/20 to-emerald-500/20', text: 'text-green-500', border: 'border-green-500/30', badge: 'bg-green-500' },
    differentiators: { bg: 'from-yellow-500/20 to-orange-500/20', text: 'text-yellow-500', border: 'border-yellow-500/30', badge: 'bg-yellow-500' },
    context: { bg: 'from-purple-500/20 to-violet-500/20', text: 'text-purple-500', border: 'border-purple-500/30', badge: 'bg-purple-500' },
  };

  const categoryIcons = {
    product: Package,
    features: Zap,
    benefits: Sparkles,
    audience: Users,
    differentiators: Target,
    context: Lightbulb,
  };

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestion?.id] || '';
  const isAnswered = currentAnswer.trim().length > 0;
  const currentColors = categoryColors[currentQuestion?.category as keyof typeof categoryColors] || categoryColors.product;
  const CategoryIcon = currentQuestion ? (categoryIcons[currentQuestion.category as keyof typeof categoryIcons] || Package) : Package;

  // Guard: if no current question, don't render
  if (!currentQuestion) {
    return (
      <div className="text-center p-8">
        <p className="text-muted-foreground">No question available at index {currentQuestionIndex}</p>
      </div>
    );
  }

  // Guard: if no choices available
  if (!currentQuestion.choices || !Array.isArray(currentQuestion.choices) || currentQuestion.choices.length === 0) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500">Error: Question has no choices available</p>
        <p className="text-sm text-muted-foreground mt-2">Question: {currentQuestion.question}</p>
        <Button onClick={onResetSearch} className="mt-4">Start Over</Button>
      </div>
    );
  }

  return (
    <>
      {/* Premium Header */}
      <motion.div 
        className="text-center mb-12"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <motion.h2 
          className="text-4xl md:text-5xl font-black mb-4 tracking-tight text-foreground leading-tight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Help us find the perfect match
        </motion.h2>

        <motion.p 
          className="text-xl text-muted-foreground max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          Answer a few quick questions to refine your influencer recommendations
        </motion.p>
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
                      <CategoryIcon className={`w-10 h-10 ${currentColors.text}`} />
                    </motion.div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <Badge 
                          className={`text-xs font-semibold ${currentColors.badge} text-white`}
                        >
                          {currentQuestion.category}
                        </Badge>
                        <Badge variant="outline" className="text-sm">
                          <Zap className="w-3 h-3 mr-1" />
                          AI Question
                        </Badge>
                      </div>
                      <h3 className="text-2xl md:text-3xl font-bold mb-3 text-foreground leading-tight">
                        {currentQuestion.question}
                      </h3>
                      <p className="text-base text-muted-foreground flex items-center gap-2">
                        <Lightbulb className="w-4 h-4" />
                        Select the best answer that matches your product
                      </p>
                    </div>
                  </div>

                  {/* Multiple Choice Options */}
                  <div className="space-y-3">
                    {currentQuestion.choices && Array.isArray(currentQuestion.choices) && currentQuestion.choices.map((choice) => (
                      <motion.button
                        key={choice.id}
                        type="button"
                        onClick={() => onAnswerChange(currentQuestion.id, choice.text)}
                        className={`w-full text-left px-5 py-4 rounded-xl border-2 transition-all duration-200 ${
                          currentAnswer === choice.text
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30 shadow-md scale-[1.02]'
                            : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:scale-[1.01]'
                        }`}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                            currentAnswer === choice.text
                              ? 'border-blue-500 bg-blue-500 shadow-lg'
                              : 'border-gray-300 dark:border-gray-600'
                          }`}>
                            {currentAnswer === choice.text && (
                              <motion.div 
                                className="w-3 h-3 rounded-full bg-white"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 500 }}
                              />
                            )}
                          </div>
                          <span className={`text-base ${
                            currentAnswer === choice.text 
                              ? 'font-semibold text-foreground' 
                              : 'text-foreground/80'
                          }`}>
                            {choice.text}
                          </span>
                        </div>
                      </motion.button>
                    ))}
                    
                    {/* "Other" option if enabled */}
                    {currentQuestion.hasOther && (
                      <div>
                        <motion.button
                          type="button"
                          onClick={() => {
                            const otherValue = otherTexts[currentQuestion.id] || '';
                            if (otherValue.trim()) {
                              onAnswerChange(currentQuestion.id, otherValue);
                            } else {
                              // Just select "Other" to show the input
                              onAnswerChange(currentQuestion.id, '__OTHER__');
                            }
                          }}
                          className={`w-full text-left px-5 py-4 rounded-xl border-2 transition-all duration-200 ${
                            currentAnswer && !currentQuestion.choices.find(c => c.text === currentAnswer)
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30 shadow-md scale-[1.02]'
                              : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:scale-[1.01]'
                          }`}
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                              currentAnswer && !currentQuestion.choices.find(c => c.text === currentAnswer)
                                ? 'border-blue-500 bg-blue-500 shadow-lg'
                                : 'border-gray-300 dark:border-gray-600'
                            }`}>
                              {currentAnswer && !currentQuestion.choices.find(c => c.text === currentAnswer) && (
                                <motion.div 
                                  className="w-3 h-3 rounded-full bg-white"
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={{ type: "spring", stiffness: 500 }}
                                />
                              )}
                            </div>
                            <span className={`text-base ${
                              currentAnswer && !currentQuestion.choices.find(c => c.text === currentAnswer)
                                ? 'font-semibold text-foreground' 
                                : 'text-foreground/80'
                            }`}>
                              Other (please specify)
                            </span>
                          </div>
                        </motion.button>
                        
                        {/* Show text input when "Other" is selected */}
                        {currentAnswer && !currentQuestion.choices.find(c => c.text === currentAnswer) && (
                          <motion.div 
                            className="mt-3 ml-10"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            transition={{ duration: 0.3 }}
                          >
                            <input
                              type="text"
                              className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-background text-foreground"
                              placeholder="Please specify your answer..."
                              value={otherTexts[currentQuestion.id] || ''}
                              onChange={(e) => {
                                setOtherTexts(prev => ({
                                  ...prev,
                                  [currentQuestion.id]: e.target.value,
                                }));
                                if (e.target.value.trim()) {
                                  onAnswerChange(currentQuestion.id, e.target.value);
                                }
                              }}
                              autoFocus
                            />
                          </motion.div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Answer validation */}
                  <AnimatePresence>
                    {isAnswered && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-4 flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800"
                      >
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                        <span className="text-base text-green-600 dark:text-green-400 font-medium">
                          Great choice! Ready to continue
                        </span>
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
