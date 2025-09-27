import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Chip,
  Stepper,
  Step,
  StepLabel,
  Fade,
  Paper,
  Divider,
} from '@mui/material';
import {
  AutoFixHigh,
  QuestionAnswer,
  CheckCircle,
  Error,
  Lightbulb,
  Edit,
} from '@mui/icons-material';
import { useThemeContext } from '../contexts/ThemeContext';
import GroqService from '../services/groq';
import type { ClarifyingQuestion, QuestionResponse } from '../services/groq';

interface ProductDescriptionRefinementProps {
  initialDescription: string;
  onRefinedDescription: (description: string) => void;
  onCancel: () => void;
}

export const ProductDescriptionRefinement: React.FC<ProductDescriptionRefinementProps> = ({
  initialDescription,
  onRefinedDescription,
  onCancel,
}) => {
  const { theme: themeMode } = useThemeContext();
  const [step, setStep] = useState(0); // 0: questions, 1: answers, 2: result
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<ClarifyingQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [refinedDescription, setRefinedDescription] = useState<string>('');

  const steps = ['Generate Questions', 'Provide Answers', 'Refined Description'];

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

  React.useEffect(() => {
    if (step === 0) {
      generateQuestions();
    }
  }, []);

  const generateQuestions = async () => {
    console.log('=== REFINEMENT COMPONENT DEBUG ===');
    console.log('Initial description:', initialDescription);
    console.log('API configured:', GroqService.isConfigured());
    
    if (!GroqService.isConfigured()) {
      console.error('API not configured!');
      setError('Groq API key is not configured. Please add VITE_GROQ_API_KEY to your environment variables.');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      console.log('Calling GroqService.generateClarifyingQuestions...');
      const generatedQuestions = await GroqService.generateClarifyingQuestions(initialDescription);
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
      const description = await GroqService.generateRefinedDescription(
        initialDescription, 
        questionResponses
      );
      setRefinedDescription(description);
      setStep(2);
    } catch (err: any) {
      setError(err.message || 'Failed to generate refined description');
    } finally {
      setLoading(false);
    }
  };

  const handleUseDescription = () => {
    onRefinedDescription(refinedDescription);
  };

  const handleEditDescription = () => {
    setStep(1); // Go back to answers step
  };

  const getAnsweredCount = () => {
    return Object.values(answers).filter(answer => answer.trim().length > 0).length;
  };

  return (
    <Card
      elevation={themeMode === 'dark' ? 6 : 4}
      sx={{
        maxWidth: 800,
        mx: 'auto',
        background: themeMode === 'dark'
          ? 'linear-gradient(145deg, #121432 0%, #1A1F45 100%)'
          : 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFF 100%)',
        border: '1px solid',
        borderColor: themeMode === 'dark' ? 'rgba(91, 141, 239, 0.15)' : 'rgba(0, 98, 255, 0.08)',
        borderRadius: 4,
      }}
    >
      <CardContent sx={{ p: 4 }}>
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <AutoFixHigh sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
            Refine Your Product Description
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Let's create a more compelling and detailed description for better influencer matching
          </Typography>
        </Box>

        {/* Stepper */}
        <Stepper activeStep={step} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {/* Error Display */}
        {error && (
          <Fade in={!!error}>
            <Alert
              severity="error"
              sx={{ mb: 3, borderRadius: 2 }}
              icon={<Error />}
            >
              {error}
            </Alert>
          </Fade>
        )}

        {/* Step 0: Generating Questions */}
        {step === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CircularProgress size={40} sx={{ mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Analyzing Your Product...
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Our AI is generating personalized questions to better understand your product
            </Typography>
          </Box>
        )}

        {/* Step 1: Answer Questions */}
        {step === 1 && !loading && (
          <Fade in={step === 1}>
            <Box>
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <QuestionAnswer sx={{ mr: 1 }} />
                  Answer These Questions ({getAnsweredCount()}/{questions.length})
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Provide as much detail as possible to create the best description
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mb: 4 }}>
                {questions.map((question, index) => (
                  <Paper
                    key={question.id}
                    elevation={1}
                    sx={{
                      p: 3,
                      borderRadius: 3,
                      border: '1px solid',
                      borderColor: answers[question.id]?.trim() 
                        ? 'success.main' 
                        : themeMode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                      background: themeMode === 'dark'
                        ? 'rgba(255, 255, 255, 0.02)'
                        : 'rgba(255, 255, 255, 0.7)',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                      <Box
                        sx={{
                          mr: 2,
                          mt: 0.5,
                          fontSize: '1.2rem',
                        }}
                      >
                        {categoryIcons[question.category]}
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                            Question {index + 1}
                          </Typography>
                          <Chip
                            label={question.category}
                            size="small"
                            sx={{
                              ml: 1,
                              bgcolor: categoryColors[question.category],
                              color: 'white',
                              fontSize: '0.7rem',
                              height: 20,
                            }}
                          />
                        </Box>
                        <Typography variant="body1" sx={{ mb: 2 }}>
                          {question.question}
                        </Typography>
                        <TextField
                          fullWidth
                          multiline
                          rows={2}
                          placeholder="Your answer..."
                          value={answers[question.id] || ''}
                          onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                borderColor: 'primary.main',
                                borderWidth: '2px',
                              },
                            }
                          }}
                        />
                      </Box>
                    </Box>
                  </Paper>
                ))}
              </Box>

              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="outlined"
                  onClick={onCancel}
                  sx={{ flex: 1 }}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  onClick={generateRefinedDescription}
                  disabled={loading || getAnsweredCount() === 0}
                  startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Lightbulb />}
                  sx={{
                    flex: 1,
                    background: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                  }}
                >
                  {loading ? 'Generating...' : 'Generate Description'}
                </Button>
              </Box>
            </Box>
          </Fade>
        )}

        {/* Step 2: Show Refined Description */}
        {step === 2 && !loading && (
          <Fade in={step === 2}>
            <Box>
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <CheckCircle sx={{ mr: 1, color: 'success.main' }} />
                  Your Refined Description
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  This optimized description will be used for influencer matching
                </Typography>
              </Box>

              <Paper
                elevation={2}
                sx={{
                  p: 3,
                  mb: 4,
                  borderRadius: 3,
                  background: themeMode === 'dark'
                    ? 'linear-gradient(145deg, #1A1F45 0%, #121432 100%)'
                    : 'linear-gradient(145deg, #F8FAFF 0%, #FFFFFF 100%)',
                  border: '2px solid',
                  borderColor: 'success.main',
                }}
              >
                <Typography variant="body1" sx={{ lineHeight: 1.7 }}>
                  {refinedDescription}
                </Typography>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary">
                    Word count: {refinedDescription.split(/\s+/).length} words
                  </Typography>
                  <Chip
                    label="Optimized for AI matching"
                    size="small"
                    color="success"
                    variant="outlined"
                  />
                </Box>
              </Paper>

              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="outlined"
                  onClick={handleEditDescription}
                  startIcon={<Edit />}
                  sx={{ flex: 1 }}
                >
                  Edit Answers
                </Button>
                <Button
                  variant="contained"
                  onClick={handleUseDescription}
                  startIcon={<CheckCircle />}
                  sx={{
                    flex: 1,
                    background: themeMode === 'dark'
                      ? 'linear-gradient(135deg, #5B8DEF 0%, #6366F1 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #6366F1 100%)',
                  }}
                >
                  Use This Description
                </Button>
              </Box>
            </Box>
          </Fade>
        )}

        {/* Loading State for Step 1 to 2 */}
        {step === 1 && loading && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CircularProgress size={40} sx={{ mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Creating Your Refined Description...
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Our AI is crafting a compelling, keyword-rich description based on your answers
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default ProductDescriptionRefinement;