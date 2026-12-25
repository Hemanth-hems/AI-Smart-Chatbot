
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.ai_routes import ai_bp


# Load root .env file
ROOT_DIR = Path(__file__).resolve().parents[1]
load_dotenv(ROOT_DIR / ".env")


app = FastAPI(
    title="AI Smart Chatbot API",
    description="AI Chatbot powered by Gemini",
    version="1.0.0"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)



# Register AI routes
app.include_router(ai_bp)


@app.get("/")
def home():
    return {
        "message": "AI Smart Chatbot FastAPI is running"
    }
