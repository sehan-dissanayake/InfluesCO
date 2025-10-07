import Groq from 'groq-sdk';

// Configuration
const GROQ_API_KEY = (import.meta.env?.VITE_GROQ_API_KEY as string) || 'Fallback api key';
// Try these models in order of preference (most capable first)
const MODELS = [
  'llama-3.1-70b-instant',    // Most capable if available
  'llama-3.1-8b-instant',     // Fast and reliable
  'mixtral-8x7b-32768',       // Alternative option
];
const MODEL = 'llama-3.1-8b-instant'; // Default to fastest reliable model

// Initialize Groq client
const groq = new Groq({
  apiKey: GROQ_API_KEY,
  dangerouslyAllowBrowser: true, // Note: In production, use a backend proxy
});

export interface ClarifyingQuestion {
  id: string;
  question: string;
  category: 'product' | 'features' | 'benefits' | 'audience' | 'differentiators';
}

export interface QuestionResponse {
  questionId: string;
  answer: string;
}

export class GroqService {
  /**
   * Try API call with fallback models if primary fails
   */
  private static async tryApiCall(messages: any[], options: any = {}) {
    const modelsToTry = [MODEL, ...MODELS.filter(m => m !== MODEL)];
    
    for (const modelToTry of modelsToTry) {
      try {
        console.log(`Trying model: ${modelToTry}`);
        const response = await groq.chat.completions.create({
          ...options,
          messages,
          model: modelToTry,
        });
        console.log(`Success with model: ${modelToTry}`);
        return response;
      } catch (error: any) {
        console.log(`Failed with model ${modelToTry}:`, error.message);
        if (error.message?.includes('decommissioned') || error.message?.includes('model_decommissioned')) {
          continue; // Try next model
        } else {
          throw error; // Different error, don't retry
        }
      }
    }
    throw new Error('All models failed or are decommissioned');
  }

  /**
   * Generate 3-5 clarifying questions about the product
   */
  static async generateClarifyingQuestions(rawInput: string): Promise<ClarifyingQuestion[]> {
    console.log('=== GROQ API DEBUG START ===');
    console.log('Raw input received:', rawInput);
    console.log('API Key configured:', GROQ_API_KEY ? `${GROQ_API_KEY.substring(0, 10)}...` : 'NO KEY');
    console.log('Model:', MODEL);

    const systemPrompt = `You are a product marketing expert. Based on the raw product description provided, generate 3-4 specific clarifying questions to better understand the product.

Focus primarily on:
- Product type and category
- Key ingredients/components (if applicable)
- Core features and functionality
- Main benefits and problems solved
- Unique selling points and differentiators

DO NOT ask about target audience, tone, or marketing goals as these will be handled separately.

CRITICAL: You must respond with ONLY a valid JSON array. Do not include any other text, explanations, or formatting. Just the raw JSON.

Return your response as a JSON array with this exact structure:
[
  {
    "id": "q1",
    "question": "What specific type of product is this?",
    "category": "product"
  },
  {
    "id": "q2", 
    "question": "What are the key ingredients or components?",
    "category": "features"
  }
]

Categories must be one of: "product", "features", "benefits", "differentiators"

Ensure questions are specific, actionable, and will help create a compelling product description.

REMEMBER: Respond with ONLY the JSON array, nothing else.`;

    console.log('System prompt prepared, making API call...');

    try {
      const response = await this.tryApiCall([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Product description to analyze: "${rawInput}"\n\nGenerate 3-5 clarifying questions as a JSON array only.` }
      ], {
        temperature: 0.3,  // Lower temperature for more consistent JSON output
        max_tokens: 1000,
      });

      console.log('API response received:', response);
      console.log('Response choices:', response.choices);

      const content = response.choices[0]?.message?.content;
      console.log('Raw content from API:', content);

      if (!content) {
        console.error('ERROR: No content in API response');
        throw new Error('No response received from Groq API');
      }

      console.log('Attempting to parse JSON...');
      
      // Try to extract JSON from the response if it contains extra text
      let cleanContent = content.trim();
      
      // Look for JSON array pattern
      const jsonMatch = cleanContent.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        cleanContent = jsonMatch[0];
        console.log('Extracted JSON from response:', cleanContent);
      }
      
      // If response doesn't look like JSON, provide fallback questions
      if (!cleanContent.startsWith('[')) {
        console.warn('Response is not JSON, using fallback questions');
        const fallbackQuestions: ClarifyingQuestion[] = [
          {
            "id": "q1",
            "question": "What specific type of product or service is this?",
            "category": "product"
          },
          {
            "id": "q2",
            "question": "What are the main features or key components?",
            "category": "features"
          },
          {
            "id": "q3",
            "question": "What primary benefits does this provide to users?",
            "category": "benefits"
          },
          {
            "id": "q4",
            "question": "What makes this different from competitors?",
            "category": "differentiators"
          }
        ];
        return fallbackQuestions;
      }

      // Parse JSON response
      const questions = JSON.parse(cleanContent);
      console.log('Parsed questions:', questions);
      
      // Validate structure
      if (!Array.isArray(questions) || questions.length === 0) {
        console.error('ERROR: Invalid questions format - not an array or empty:', questions);
        throw new Error('Invalid questions format received');
      }

      console.log('=== GROQ API DEBUG SUCCESS ===');
      return questions;
    } catch (error: any) {
      console.error('=== GROQ API DEBUG ERROR ===');
      console.error('Full error object:', error);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      
      if (error.response) {
        console.error('API Error Response:', error.response);
        console.error('API Error Status:', error.response.status);
        console.error('API Error Data:', error.response.data);
      }
      
      // More specific error messages
      if (error.message && error.message.includes('JSON')) {
        throw new Error(`Failed to parse API response as JSON: ${error.message}`);
      } else if (error.message && error.message.includes('API key')) {
        throw new Error(`API authentication failed: ${error.message}`);
      } else if (error.message && error.message.includes('rate limit')) {
        throw new Error(`Rate limit exceeded: ${error.message}`);
      } else {
        throw new Error(`Failed to generate clarifying questions: ${error.message || 'Unknown error'}`);
      }
    }
  }

  /**
   * Generate final refined product description based on raw input and answers using specific prompt format
   */
  static async generateRefinedDescription(
    rawInput: string, 
    questionResponses: QuestionResponse[]
  ): Promise<string> {
    const answersText = questionResponses
      .map(r => `${r.questionId}: ${r.answer}`)
      .join('\n');

    const systemPrompt = `You are an expert brand strategist and product marketing copywriter expert. 
A brand has described their product as: "${rawInput}"

Additional clarifying information:
${answersText}

Expand this into a detailed influencer marketing profile that is marketing-friendly and optimized for influencer matching.

Requirements:
- 100-150 words exactly
- Marketing-friendly and engaging tone
- Keyword-rich and SEO-optimized
- Embedding-ready for similarity matching
- Clearly explain: product type, features, benefits, unique selling points, and use cases
- Avoid vague claims like "best" or "number one"
- Focus on concrete benefits and differentiators
- Use compelling but honest language
- Be specific, concise, and focus on influencer-brand matching

Include the following:
1. Product type and category (what exactly is the product).
2. Key features and unique selling points.
3. Ideal target audience (age group, demographics, lifestyle).
4. Geographic focus (assume Sri Lanka unless otherwise mentioned).
5. Marketing tone/positioning (premium, affordable, fun, family-friendly, youth-focused).
6. Ideal influencer types (niches, styles, demographics, audience types).

Output format:
- Product: <product type>
- Features: <short bullet list>
- Target Audience: <demographics>
- Tone/Positioning: <description>
- Suitable Influencers: <categories/niches>
- Expanded Summary: <3–5 sentences influencer-matching description>

Return ONLY the formatted description following this exact structure.`;

    const userPrompt = `Please create the detailed influencer marketing profile based on the brand description and additional information provided above.`;

    try {
      const response = await this.tryApiCall([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ], {
        temperature: 0.6,
        max_tokens: 500,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response received from Groq API');
      }

      // Clean up the response (remove any extra formatting)
      const cleanedDescription = content.trim();
      
      return cleanedDescription;
    } catch (error) {
      console.error('Error generating refined description:', error);
      throw new Error('Failed to generate refined description. Please try again.');
    }
  }

  /**
   * Check if Groq API is properly configured
   */
  static isConfigured(): boolean {
    console.log('Checking API configuration...');
    console.log('GROQ_API_KEY exists:', !!GROQ_API_KEY);
    console.log('GROQ_API_KEY length:', GROQ_API_KEY ? GROQ_API_KEY.length : 0);
    console.log('Not placeholder:', GROQ_API_KEY !== 'YOUR_GROQ_API_KEY_HERE');
    
    const configured = GROQ_API_KEY !== 'YOUR_GROQ_API_KEY_HERE' && !!GROQ_API_KEY;
    console.log('Final configured status:', configured);
    
    return configured;
  }
}

export default GroqService;