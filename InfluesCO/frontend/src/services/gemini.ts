import api from './api';

export interface AnswerChoice {
  id: string;
  text: string;
}

export interface ClarifyingQuestion {
  id: string;
  question: string;
  category: 'product' | 'features' | 'benefits' | 'audience' | 'differentiators' | 'context';
  choices: AnswerChoice[];
  hasOther: boolean;
  multipleAnswers: boolean; // true = checkbox (select multiple), false = radio (select one)
}

export interface QuestionResponse {
  questionId: string;
  answer: string; // For multiple answers, this will be comma-separated
}

export class GeminiService {
  static async generateClarifyingQuestions(rawInput: string): Promise<ClarifyingQuestion[]> {
    const response = await api.post<ClarifyingQuestion[]>('/product-refinement/questions', {
      description: rawInput,
    });
    return response.data;
  }

  static async generateRefinedDescription(
    rawInput: string,
    questionResponses: QuestionResponse[],
    questions: ClarifyingQuestion[],
  ): Promise<string> {
    const questionText = new Map(questions.map(question => [question.id, question.question]));
    const answers = questionResponses.map(({ questionId, answer }) => ({
      question: questionText.get(questionId) || questionId,
      answer,
    }));
    const response = await api.post<{ description: string }>('/product-refinement/description', {
      description: rawInput,
      answers,
    });
    return response.data.description;
  }
}

export default GeminiService;
