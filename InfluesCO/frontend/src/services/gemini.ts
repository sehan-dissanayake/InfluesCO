import { GoogleGenerativeAI } from '@google/generative-ai';

// Configuration
const GEMINI_API_KEY = (import.meta.env?.VITE_GEMINI_API_KEY as string) || '';
const MODEL = 'gemini-2.0-flash'; // Same model used in backend

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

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
  /**
   * Generate 3-5 clarifying questions about the product
   */
  static async generateClarifyingQuestions(rawInput: string): Promise<ClarifyingQuestion[]> {
    console.log('=== GEMINI API DEBUG START ===');
    console.log('Raw input received:', rawInput);
    console.log('API Key configured:', GEMINI_API_KEY ? `${GEMINI_API_KEY.substring(0, 10)}...` : 'NO KEY');
    console.log('Model:', MODEL);

    const systemPrompt = `You are a product marketing expert specializing in extracting rich, descriptive details for embedding-based product-influencer matching.

Your task is to generate strategic clarifying questions WITH multiple-choice answers that will extract maximum semantic density about the product—specific attributes, use cases, sensory details, lifestyle contexts, and differentiators that enable precise matching with YouTube creators and their audiences.

Input: Raw product description from user

Your goal: Ask 3-5 laser-focused questions with multiple-choice answers that extract:
- Precise product taxonomy (exact category, subcategory, product type, variant)
- Tangible attributes (ingredients, materials, components, specifications, formulation, technology)
- Functional characteristics (features, capabilities, usage method, application, performance)
- Problem-solution fit (specific pain points addressed, benefits delivered, results achieved, transformation provided)
- Distinctive elements (unique formulation, proprietary features, origin story, quality markers, certifications, exclusivity factors)
- Contextual details (usage occasions, lifestyle fit, complementary products, sensory experience, ritual or routine integration)
- Cultural or local relevance (Sri Lankan market positioning, local ingredients, cultural significance, regional preferences)

CRITICAL - Question Format:
Each question must include:
1. The question text
2. 2-6 multiple choice answers (depending on the question)
3. Whether an "Other" option should be included (for questions where user might have unique answers)

Question types to generate:
- Yes/No questions (2 choices, single answer)
- Category selection (3-5 choices, single answer)
- Multiple relevant options (2-6 choices, can be single or multiple answers depending on question)

Guidelines for generating choices:
- Make choices specific and relevant to the question
- Include realistic, common answers
- For some questions, add "hasOther": true to allow custom input
- Decide intelligently which questions need "Other" option (e.g., target audience might need it, but yes/no questions don't)
- Decide intelligently which questions allow multiple answers with "multipleAnswers": true
  * Use "multipleAnswers": true for questions where selecting multiple options makes sense (e.g., "What features does your product have?", "What benefits does it provide?", "Who is your target audience?" when multiple demographics apply)
  * Use "multipleAnswers": false for questions where only one answer makes sense (e.g., "What is the primary category?", "What is the price range?", yes/no questions)

Strict output requirements:
- Return ONLY a valid JSON array
- No explanatory text, no markdown formatting, no code blocks
- Just the raw JSON array starting with [ and ending with ]
- Each question MUST use one of these category values ONLY: "product", "features", "benefits", "audience", "differentiators", "context"

Required JSON structure for each question:
{
  "id": "q1",
  "question": "What is the primary category of your product?",
  "category": "product",
  "choices": [
    {"id": "c1", "text": "Beauty & Skincare"},
    {"id": "c2", "text": "Food & Beverage"},
    {"id": "c3", "text": "Technology & Electronics"},
    {"id": "c4", "text": "Fashion & Accessories"}
  ],
  "hasOther": true,
  "multipleAnswers": false
}

Example output structure:
[
  {
    "id": "q1",
    "question": "What is the primary category of your product?",
    "category": "product",
    "choices": [
      {"id": "c1", "text": "Beauty & Skincare"},
      {"id": "c2", "text": "Food & Beverage"},
      {"id": "c3", "text": "Technology & Electronics"},
      {"id": "c4", "text": "Fashion & Accessories"},
      {"id": "c5", "text": "Health & Wellness"}
    ],
    "hasOther": true,
    "multipleAnswers": false
  },
  {
    "id": "q2",
    "question": "What is the price range of your product?",
    "category": "product",
    "choices": [
      {"id": "c1", "text": "Budget-friendly (Under Rs. 1,000)"},
      {"id": "c2", "text": "Mid-range (Rs. 1,000 - 5,000)"},
      {"id": "c3", "text": "Premium (Rs. 5,000 - 15,000)"},
      {"id": "c4", "text": "Luxury (Above Rs. 15,000)"}
    ],
    "hasOther": false,
    "multipleAnswers": false
  },
  {
    "id": "q3",
    "question": "What key benefits does this product provide? (Select all that apply)",
    "category": "benefits",
    "choices": [
      {"id": "c1", "text": "Improves skin texture"},
      {"id": "c2", "text": "Reduces wrinkles"},
      {"id": "c3", "text": "Brightens complexion"},
      {"id": "c4", "text": "Hydrates deeply"},
      {"id": "c5", "text": "Protects from sun damage"}
    ],
    "hasOther": true,
    "multipleAnswers": true
  },
  {
    "id": "q4",
    "question": "Who is your target audience? (Select all that apply)",
    "category": "audience",
    "choices": [
      {"id": "c1", "text": "Young adults (18-25 years)"},
      {"id": "c2", "text": "Working professionals (25-40 years)"},
      {"id": "c3", "text": "Parents and families"},
      {"id": "c4", "text": "Seniors (50+ years)"}
    ],
    "hasOther": true,
    "multipleAnswers": true
  }
]

IMPORTANT: 
- Generate 3-5 questions based on the product description
- Vary the number of choices per question (2-6 choices)
- Use "hasOther": true for questions where custom answers make sense
- Use "hasOther": false for binary or fixed-category questions
- Use "multipleAnswers": true for questions where multiple selections make sense
- Use "multipleAnswers": false for questions where only one answer should be selected
- For multiple-answer questions, consider adding "(Select all that apply)" to the question text
- Respond with ONLY the JSON array, nothing else.`;

    const userPrompt = `Raw product description: ${rawInput}

Generate 3-5 clarifying questions with multiple-choice answers as a JSON array. Respond with ONLY the JSON, no other text.`;

    try {
      console.log('Calling Gemini API...');
      
      const model = genAI.getGenerativeModel({ model: MODEL });
      const result = await model.generateContent([
        { text: systemPrompt },
        { text: userPrompt }
      ]);
      
      const response = await result.response;
      const text = response.text();
      
      console.log('Raw Gemini response:', text);

      // Clean the response - remove markdown code blocks if present
      let cleanedText = text.trim();
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.replace(/```\n?/g, '');
      }
      cleanedText = cleanedText.trim();

      console.log('Cleaned response:', cleanedText);

      // Parse the JSON
      let questions: ClarifyingQuestion[];
      try {
        questions = JSON.parse(cleanedText);
      } catch (parseError) {
        console.error('JSON parse failed:', parseError);
        console.log('Attempting to extract JSON from text...');
        
        // Try to find JSON array in the text
        const jsonMatch = cleanedText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          questions = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('Could not extract valid JSON from response');
        }
      }

      // Validate the structure
      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error('Response is not a valid array of questions');
      }

      // Ensure all questions have required fields including choices
      questions = questions.map((q, idx) => ({
        id: q.id || `q${idx + 1}`,
        question: q.question || 'No question provided',
        category: q.category || 'product',
        choices: q.choices || [],
        hasOther: q.hasOther !== undefined ? q.hasOther : false,
        multipleAnswers: q.multipleAnswers !== undefined ? q.multipleAnswers : false,
      }));

      // Validate that all questions have at least one choice
      for (const q of questions) {
        if (!q.choices || q.choices.length === 0) {
          throw new Error(`Question "${q.question}" has no choices provided`);
        }
      }

      console.log('=== GEMINI API DEBUG SUCCESS ===');
      console.log('Parsed questions:', questions);

      return questions;
    } catch (error: any) {
      console.error('=== GEMINI API DEBUG ERROR ===');
      console.error('Error details:', error);
      throw new Error(`Failed to generate questions: ${error.message || 'Unknown error'}`);
    }
  }

  /**
   * Generate a refined description based on answers
   */
  static async generateRefinedDescription(
    rawInput: string,
    questionResponses: QuestionResponse[],
    questions: ClarifyingQuestion[]
  ): Promise<string> {

    const systemPrompt = `You are an expert product marketing analyst specializing in creating embedding-optimized descriptions for influencer-product matching in the Sri Lankan market.

Your task is to create a dense, semantically rich product description that mirrors the structure and density of YouTube channel profiles, enabling precise embedding-based matching between products and relevant creators.

Input: Original product description + answers to clarifying questions

Your goal: Generate a description that matches products to creators through semantic similarity. Every word must carry descriptive weight about product attributes, usage contexts, audience fit, and lifestyle associations.

Pack into your description:

- Product identity: Specific category, subcategory, product type, variant, format, formulation details
- Tangible attributes: Exact ingredients, materials, components, specifications, technology, quality markers, origin, certifications
- Functional profile: Features, capabilities, usage method, application process, performance characteristics, results timeline
- Problem-solution mapping: Specific pain points addressed, benefits delivered, transformations provided, needs fulfilled
- Experiential qualities: Sensory details (texture, scent, taste, feel), user experience, ritual or routine integration, visible results
- Lifestyle context: Usage occasions, daily routines where product fits, complementary activities, aspirational associations, social contexts
- Audience psychographics: Who needs this (age, lifestyle, values, concerns, aspirations), socioeconomic indicators, cultural fit, traditional versus modern orientation
- Category positioning: Market niche, price tier indicators (budget, mid-range, premium, luxury), local versus imported appeal, exclusivity signals
- Differentiators: Unique formulation, proprietary elements, competitive advantages, standout features, special claims
- Integration potential: How creators would showcase this (reviews, tutorials, lifestyle integration, before-after, unboxing, daily routine), demonstration opportunities, content angles

CRITICAL - Ecosystem keyword integration:
Think beyond the direct product and include the full semantic ecosystem that relevant creators operate in. For each product, identify and naturally weave in:
- Parent brands/platforms: (e.g., iPhone case → Apple, iOS, iPhone Pro Max, smartphone)
- Related technologies: (e.g., phone accessory → wireless charging, MagSafe, screen protector, mobile apps)
- Content creator niches: (e.g., skincare → beauty routine, makeup tutorial, self-care, Korean skincare, dermatologist-approved)
- Adjacent product categories: (e.g., fitness supplement → workout, gym, protein, muscle building, athletic performance)
- Complementary activities: (e.g., camera → photography, videography, content creation, vlogging, cinematography)
- Popular search terms in niche: (e.g., gaming headset → esports, streaming, Twitch, Discord, gameplay, gaming setup)
- Review/comparison keywords: (e.g., tech review, unboxing, comparison, versus, best of, top picks, hands-on)
- Lifestyle terminology: (e.g., luxury watch → fashion, style, accessories, status, formal wear, business attire)

These ecosystem keywords help match products with creators who cover the broader category, not just the exact product type. A tech reviewer who covers smartphones is perfect for phone cases even if they don't specifically focus on cases.

Examples of ecosystem thinking:
- Laptop stand → laptop, MacBook, desk setup, productivity, work from home, ergonomics, tech accessories, remote work, digital nomad
- Face moisturizer → skincare routine, beauty, self-care, K-beauty, glowing skin, anti-aging, dermatology, morning routine, skin type
- Protein powder → fitness, gym, workout, bodybuilding, muscle gain, nutrition, health, athletic performance, supplement stack
- Camera lens → photography, videography, DSLR, mirrorless, content creation, YouTube setup, cinematic, photo editing
- Cooking oil → recipes, cooking, food preparation, healthy eating, kitchen essentials, meal prep, home cooking, culinary

Critical rules:
- Write one continuous paragraph (150-250 words)
- Use ONLY English words in output
- Eliminate ALL filler: no "this product," "it offers," "designed to," "perfect for," "helps you"
- Start directly with dense descriptors: "Vitamin C brightening serum sensitive skin hyperpigmentation dark spots beauty routine skincare enthusiast K-beauty dermatologist morning ritual anti-aging glow..."
- Use noun-dense phrases and comma-separated attributes
- Every word must describe product traits, usage context, audience fit, lifestyle association, OR ecosystem keywords
- Naturally integrate 15-25 ecosystem keywords throughout the description without forcing or listing
- No marketing fluff, no unsubstantiated claims, no generic platitudes
- Pack maximum concrete details from provided answers
- Mirror the density and flow of channel descriptions for embedding alignment
- Include specific details that would appear in creator content (visible, demonstrable, experiential)
- Use varied vocabulary around same concepts for semantic richness
- Think: "What channels would naturally feature or review this product?" and include their terminology

Output ONLY the refined product description paragraph in English, nothing else. No introductions, explanations, or formatting markers.`;

    // Create a map for quick question lookup
    const questionMap = new Map(questions.map(q => [q.id, q.question]));
    
    // Format answers with full question text
    const answersText = questionResponses
      .map(qr => {
        const questionText = questionMap.get(qr.questionId) || qr.questionId;
        return `Q: ${questionText}\nA: ${qr.answer}`;
      })
      .join('\n\n');

    const userPrompt = `Original product description: ${rawInput}

Answers to clarifying questions:
${answersText}

Generate a refined product description (150-250 words) based on this information.`;
console.log(answersText)
    try {
      const model = genAI.getGenerativeModel({ model: MODEL });
      const result = await model.generateContent([
        { text: systemPrompt },
        { text: userPrompt }
      ]);
      
      const response = await result.response;
      const refinedDescription = response.text().trim();

      if (!refinedDescription || refinedDescription.length < 50) {
        throw new Error('Generated description is too short or empty');
      }

      console.log('Generated refined description:', refinedDescription);
      return refinedDescription;
    } catch (error: any) {
      console.error('Error generating refined description:', error);
      throw new Error(`Failed to generate refined description: ${error.message || 'Unknown error'}`);
    }
  }

  /**
   * Test if the Gemini API is accessible
   */
  static async testConnection(): Promise<boolean> {
    try {
      const model = genAI.getGenerativeModel({ model: MODEL });
      const result = await model.generateContent('Hello');
      const response = await result.response;
      return !!response.text();
    } catch (error) {
      console.error('Gemini API test failed:', error);
      return false;
    }
  }

  /**
   * Check if Gemini API is properly configured
   */
  static isConfigured(): boolean {
    console.log('Checking Gemini configuration...');
    console.log('GEMINI_API_KEY exists:', !!GEMINI_API_KEY);
    console.log('GEMINI_API_KEY length:', GEMINI_API_KEY ? GEMINI_API_KEY.length : 0);
    return !!GEMINI_API_KEY && GEMINI_API_KEY.length > 10;
  }
}

export default GeminiService;
