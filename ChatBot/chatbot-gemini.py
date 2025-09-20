from fastapi import FastAPI
from pydantic import BaseModel
import os
from dotenv import load_dotenv
from typing import Optional, Dict, List
import uuid
from enum import Enum
import google.generativeai as genai
from google.generativeai.types import GenerationConfig, HarmBlockThreshold, HarmCategory

load_dotenv()

app = FastAPI()

genai.configure(api_key=os.getenv("GOOGLE_GENAI_API_KEY"))

# Initialize the Gemini model 
generation_config = GenerationConfig(
    temperature=0.7,
    max_output_tokens=512
)
model = genai.GenerativeModel(
    model_name="gemini-2.5-flash-preview-05-20",
    generation_config=generation_config,
    safety_settings={
        HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
        HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
        HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
        HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
    }
)

# Conversation states
class ConversationState(str, Enum):
    INITIAL = "initial"
    PRODUCT_DESCRIPTION = "product_description"
    CATEGORY = "category"
    AUDIENCE = "audience"
    USPS = "usps"
    GOALS = "goals"
    TONE = "tone"
    CONFIRMATION = "confirmation"
    COMPLETED = "completed"

# Session data structure
class SessionData(BaseModel):
    session_id: str
    state: ConversationState
    product_description: Optional[str] = None
    category: Optional[str] = None
    audience: Optional[str] = None
    usps: Optional[str] = None
    goals: Optional[str] = None
    tone: Optional[str] = None
    enriched_description: Optional[str] = None

# Request models
class ChatMessage(BaseModel):
    session_id: Optional[str] = None
    message: str

class ChatResponse(BaseModel):
    session_id: str
    bot_message: str
    options: Optional[List[str]] = None
    state: str
    enriched_description: Optional[str] = None

# In-memory session storage
sessions: Dict[str, SessionData] = {}

# Options
CATEGORIES = [
    "Beauty & Personal Care",
    "Fashion & Lifestyle",
    "Food & Beverages",
    "Health & Fitness",
    "Tech & Gadgets",
    "Other"
]

GOALS = [
    "Brand awareness",
    "Driving sales",
    "Community engagement",
    "Product launch"
]

TONES = [
    "Fun & Trendy",
    "Professional & Informative",
    "Relatable & Casual",
    "Luxury & Premium"
]

def get_or_create_session(session_id: Optional[str] = None) -> SessionData:
    """Retrieves or creates a session for the given ID."""
    if session_id and session_id in sessions:
        return sessions[session_id]

    new_session_id = str(uuid.uuid4())
    session = SessionData(session_id=new_session_id, state=ConversationState.INITIAL)
    sessions[new_session_id] = session
    return session

def generate_enriched_description(session: SessionData) -> str:
    """Generate enriched product description using Gemini Flash 2.5."""
    prompt = f"""
You are a product description enrichment assistant for an influencer marketing platform.
Create a detailed, engaging product description suitable for influencer matching based on the following details:

Product: {session.product_description}
Category: {session.category}
Target Audience: {session.audience}
Unique Selling Points: {session.usps}
Marketing Goals: {session.goals}
Tone/Style: {session.tone}

Create a comprehensive product description that captures the essence of the product and would help match it with suitable Sri Lankan influencers. The description should be engaging and highlight the key aspects that would appeal to the target audience.

Output only the enriched product description in plain text.
"""
    try:
        response = model.generate_content(prompt)

        # Check for safety block
        if response.prompt_feedback and response.prompt_feedback.block_reason:
            return "Content generation was blocked due to a safety policy. Please try different inputs."

        # Check if candidates exist
        if not response.candidates or not response.candidates[0].content:
            return "An error occurred while generating the description. No valid content was returned."

        candidate = response.candidates[0]
        # finish_reason: 0 = STOP, 1 = MAX_TOKENS, 2 = SAFETY, 3 = RECITATION
        if hasattr(candidate, 'finish_reason') and candidate.finish_reason != 0:
            if candidate.finish_reason == 2:
                return "Content generation was blocked due to a safety policy. Please try different inputs."
            else:
                return f"Content generation did not complete successfully (finish_reason={candidate.finish_reason}). Please try again."

        # Only access response.text if finish_reason is 0
        return response.text.strip()
    except Exception as e:
        print(f"Error generating content with Gemini API: {e}")
        return "An error occurred while generating the description. Please try again later."


@app.post("/chat", response_model=ChatResponse)
def chat(message: ChatMessage):
    """
    Handles the conversational flow for product description enrichment.
    """
    session = get_or_create_session(message.session_id)
    user_input = message.message.strip()

    if session.state == ConversationState.INITIAL:
        session.state = ConversationState.PRODUCT_DESCRIPTION
        bot_message = "Hi 👋 I can help you find the most suitable Sri Lankan influencers for your product. Could you please give me a short description of your product?"
        return ChatResponse(session_id=session.session_id, bot_message=bot_message, state=session.state.value)

    elif session.state == ConversationState.PRODUCT_DESCRIPTION:
        session.product_description = user_input
        session.state = ConversationState.CATEGORY
        bot_message = "Great! To match you with the right influencers, can you tell me which category your product fits best?"
        return ChatResponse(session_id=session.session_id, bot_message=bot_message, options=CATEGORIES, state=session.state.value)

    elif session.state == ConversationState.CATEGORY:
        # Validate that the user input is a valid category
        session.category = user_input
        session.state = ConversationState.AUDIENCE
        bot_message = "Who is your main target audience? (e.g., age, gender, lifestyle, location)"
        return ChatResponse(session_id=session.session_id, bot_message=bot_message, state=session.state.value)

    elif session.state == ConversationState.AUDIENCE:
        session.audience = user_input
        session.state = ConversationState.USPS
        bot_message = "What makes your product special? (e.g., eco-friendly, affordable, premium quality, organic, luxury, etc.)"
        return ChatResponse(session_id=session.session_id, bot_message=bot_message, state=session.state.value)

    elif session.state == ConversationState.USPS:
        session.usps = user_input
        session.state = ConversationState.GOALS
        bot_message = "What's your main goal with influencer marketing?"
        return ChatResponse(session_id=session.session_id, bot_message=bot_message, options=GOALS, state=session.state.value)

    elif session.state == ConversationState.GOALS:
        session.goals = user_input
        session.state = ConversationState.TONE
        bot_message = "What kind of tone/style do you want from the influencer?"
        return ChatResponse(session_id=session.session_id, bot_message=bot_message, options=TONES, state=session.state.value)

    elif session.state == ConversationState.TONE:
        session.tone = user_input
        session.state = ConversationState.CONFIRMATION
        enriched_desc = generate_enriched_description(session)
        session.enriched_description = enriched_desc
        bot_message = f"Thanks! Here's a detailed product description based on what you told me:\n\n👉 \"{enriched_desc}\"\n\nDoes this look right, or would you like me to adjust anything?"
        return ChatResponse(session_id=session.session_id, bot_message=bot_message, state=session.state.value, enriched_description=enriched_desc)

    elif session.state == ConversationState.CONFIRMATION:
        if user_input.lower() in ["looks good", "good", "yes", "perfect", "ok", "okay"]:
            session.state = ConversationState.COMPLETED
            bot_message = "Perfect ✅ I'll use this enriched description to find the best influencers for you."
            return ChatResponse(session_id=session.session_id, bot_message=bot_message, state=session.state.value, enriched_description=session.enriched_description)
        else:
            bot_message = "I understand you'd like some adjustments. Could you tell me what specific changes you'd like me to make to the description?"
            return ChatResponse(session_id=session.session_id, bot_message=bot_message, state=session.state.value)

    else:
        bot_message = "Thank you for using our service! If you'd like to create another product description, please start a new conversation."
        return ChatResponse(session_id=session.session_id, bot_message=bot_message, state=session.state.value)

@app.get("/")
def read_root():
    return {"message": "Influencer Product Description Chatbot API"}

@app.post("/enrich")
def enrich_product(details: dict):
    """Legacy endpoint for direct product enrichment."""
    prompt = f"""
You are a product description enrichment assistant.
Given the following product details, generate a single enriched description
that is clear, engaging, and suitable for influencer matching.

Product Category: {details.get('category', '')}
Target Audience: {details.get('audience', '')}
Unique Selling Points: {details.get('usps', '')}
Marketing Goals: {details.get('goals', '')}
Tone/Style: {details.get('tone', '')}

Output only the enriched product description in plain text.
"""
    try:
        # Debug
        print("Generating content with Gemini API...")

        response = model.generate_content(prompt)

        # Debug
        print("Content generated.")
        print(response)

        if response.prompt_feedback and response.prompt_feedback.block_reason:
            return {"error": "Content generation was blocked due to a safety policy. Please try different inputs."}
        
        # Check if no candidates were returned.
        if not response.candidates or not response.candidates[0].content:
            return {"error": "An error occurred while generating the description. No valid content was returned."}
        
        # enriched_description = response.text.strip()
        enriched_description = response.strip()
        return {"enriched_description": enriched_description}
    except Exception as e:
        return {"error": f"An error occurred: {e}"}
