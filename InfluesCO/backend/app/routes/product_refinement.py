from typing import Literal

import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, TypeAdapter, ValidationError

from app.config import settings
from app.dependencies import get_current_brand_user
from app.services.product_refinement_prompts import DESCRIPTION_PROMPT, QUESTIONS_PROMPT


router = APIRouter(
    prefix="/product-refinement",
    tags=["product-refinement"],
    dependencies=[Depends(get_current_brand_user)],
)


class ProductDescription(BaseModel):
    description: str = Field(min_length=20, max_length=3000)


class Answer(BaseModel):
    question: str = Field(min_length=1, max_length=500)
    answer: str = Field(min_length=1, max_length=2000)


class RefinementRequest(ProductDescription):
    answers: list[Answer] = Field(min_length=1, max_length=6)


class Choice(BaseModel):
    id: str
    text: str


class Question(BaseModel):
    id: str
    question: str
    category: Literal["product", "features", "benefits", "audience", "differentiators", "context"]
    choices: list[Choice] = Field(min_length=1)
    hasOther: bool = False
    multipleAnswers: bool = False


async def generate_product_text(instructions: str, prompt: str, mime_type: str) -> str:
    if not settings.gemini_api_key:
        raise HTTPException(status_code=503, detail="Product refinement is unavailable")

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.gemini_model}:generateContent"
    payload = {
        "systemInstruction": {"parts": [{"text": instructions}]},
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": mime_type},
    }

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(url, headers={"x-goog-api-key": settings.gemini_api_key}, json=payload)
            response.raise_for_status()
            parts = response.json()["candidates"][0]["content"]["parts"]
            return "".join(part.get("text", "") for part in parts if not part.get("thought")).strip()
    except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError, AttributeError):
        raise HTTPException(status_code=502, detail="Product refinement provider could not complete the request") from None


@router.post("/questions")
async def clarifying_questions(request: ProductDescription) -> list[Question]:
    text = await generate_product_text(
        QUESTIONS_PROMPT,
        f"Raw product description: {request.description}\n\nGenerate 3–5 clarifying questions as a JSON array.",
        "application/json",
    )
    try:
        questions = TypeAdapter(list[Question]).validate_json(text)
    except ValidationError:
        questions = []
    if not questions:
        raise HTTPException(status_code=502, detail="Product refinement returned no usable questions")
    return questions


@router.post("/description")
async def refined_description(request: RefinementRequest) -> dict[str, str]:
    answers = "\n\n".join(f"Q: {item.question}\nA: {item.answer}" for item in request.answers)
    prompt = f"Original product description: {request.description}\n\nAnswers to clarifying questions:\n{answers}"
    text = await generate_product_text(DESCRIPTION_PROMPT, prompt, "text/plain")
    if len(text) < 50:
        raise HTTPException(status_code=502, detail="Product refinement returned an incomplete description")
    return {"description": text}
