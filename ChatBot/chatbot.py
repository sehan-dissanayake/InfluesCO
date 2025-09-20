import os
import sys
from dotenv import load_dotenv
from typing import Optional, Dict, List
import uuid
from enum import Enum
import google.generativeai as genai
from google.generativeai.types import GenerationConfig, HarmBlockThreshold, HarmCategory

# Load environment variables
load_dotenv()

# --- Configuration and Initialization ---

# Check for API key
API_KEY = os.getenv("GOOGLE_GENAI_API_KEY")
if not API_KEY:
    print("Error: GOOGLE_GENAI_API_KEY not found in environment variables.")
    print("Please create a .env file with GOOGLE_GENAI_API_KEY='YOUR_API_KEY'")
    sys.exit(1)

genai.configure(api_key=API_KEY)

# Initialize the Gemini model with a generation configuration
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

# --- Data Models (adapted for script) ---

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
    ADJUSTMENT = "adjustment"

class SessionData:
    """A simplified class to hold session data for a single user."""
    def __init__(self, session_id: str):
        self.session_id = session_id
        self.state: ConversationState = ConversationState.INITIAL
        self.product_description: Optional[str] = None
        self.category: Optional[str] = None
        self.audience: Optional[str] = None
        self.usps: Optional[str] = None
        self.goals: Optional[str] = None
        self.tone: Optional[str] = None
        self.enriched_description: Optional[str] = None

# --- Static Options ---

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

# --- Core Logic ---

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


def process_message(session: SessionData, user_input: str) -> str:
    """Processes a user message based on the current session state."""
    
    if session.state == ConversationState.INITIAL:
        session.state = ConversationState.PRODUCT_DESCRIPTION
        return "Hi 👋 I can help you find the most suitable Sri Lankan influencers for your product. Could you please give me a short description of your product?"

    elif session.state == ConversationState.PRODUCT_DESCRIPTION:
        session.product_description = user_input
        session.state = ConversationState.CATEGORY
        return f"Great! To match you with the right influencers, can you tell me which category your product fits best?\nOptions: {', '.join(CATEGORIES)}"

    elif session.state == ConversationState.CATEGORY:
        session.category = user_input
        session.state = ConversationState.AUDIENCE
        return "Who is your main target audience? (e.g., age, gender, lifestyle, location)"

    elif session.state == ConversationState.AUDIENCE:
        session.audience = user_input
        session.state = ConversationState.USPS
        return "What makes your product special? (e.g., eco-friendly, affordable, premium quality, organic, luxury, etc.)"

    elif session.state == ConversationState.USPS:
        session.usps = user_input
        session.state = ConversationState.GOALS
        return f"What's your main goal with influencer marketing?\nOptions: {', '.join(GOALS)}"

    elif session.state == ConversationState.GOALS:
        session.goals = user_input
        session.state = ConversationState.TONE
        return f"What kind of tone/style do you want from the influencer?\nOptions: {', '.join(TONES)}"

    elif session.state == ConversationState.TONE:
        session.tone = user_input
        session.state = ConversationState.CONFIRMATION
        enriched_desc = generate_enriched_description(session)
        session.enriched_description = enriched_desc
        return f"Thanks! Here's a detailed product description based on what you told me:\n\n👉 \"{enriched_desc}\"\n\nDoes this look right, or would you like me to adjust anything? Type 'yes' to confirm or 'no' to adjust."

    elif session.state == ConversationState.CONFIRMATION:
        if user_input.lower() in ["looks good", "good", "yes", "perfect", "ok", "okay"]:
            session.state = ConversationState.COMPLETED
            return "Perfect ✅ I'll use this enriched description to find the best influencers for you."
        else:
            session.state = ConversationState.ADJUSTMENT
            return "I understand you'd like some adjustments. Could you tell me what specific changes you'd like me to make to the description?"

    elif session.state == ConversationState.ADJUSTMENT:
        # For simplicity, we'll regenerate the description with the user's feedback.
        # In a real app, you might feed the full conversation history to the model.
        session.product_description += f"\n\nUser feedback for adjustment: {user_input}"
        enriched_desc = generate_enriched_description(session)
        session.enriched_description = enriched_desc
        session.state = ConversationState.CONFIRMATION
        return f"I've updated the description with your feedback:\n\n👉 \"{enriched_desc}\"\n\nHow does this look? Type 'yes' to confirm or 'no' to adjust again."

    else:
        # ConversationState.COMPLETED
        return "Thank you for using our service! If you'd like to create another product description, please restart the script."


def main():
    """Main conversational loop for the terminal chatbot."""
    session = SessionData(session_id=str(uuid.uuid4()))
    
    # Get the initial message
    bot_message = process_message(session, "")
    print("Bot:", bot_message)
    
    # Main loop for interaction
    while session.state != ConversationState.COMPLETED:
        user_input = input("You: ")
        if user_input.lower() in ["exit", "quit", "stop"]:
            print("Bot: Goodbye!")
            break
            
        bot_message = process_message(session, user_input)
        print("Bot:", bot_message)


if __name__ == "__main__":
    main()
