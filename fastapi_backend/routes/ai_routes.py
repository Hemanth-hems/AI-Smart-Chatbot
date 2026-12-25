
import os
import traceback
from pathlib import Path

import jwt
from dotenv import load_dotenv
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form
)
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from schemas.chat_schema import (
    ChatRequest,
    ChatResponse,
    ChatHistoryResponse
)

from services.ai_service import (
    generate_ai_response,
    get_chat_history,
    process_uploaded_document
)


# Load root .env file
ROOT_DIR = Path(__file__).resolve().parents[2]
load_dotenv(ROOT_DIR / ".env")


# Router configuration
ai_bp = APIRouter(
    prefix="/api/ai",
    tags=["AI Chat"]
)

security = HTTPBearer()


# JWT Authentication
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials
    secret = os.getenv("JWT_SECRET")

    if not secret:
        raise HTTPException(
            status_code=500,
            detail="JWT_SECRET is not configured"
        )

    try:
        payload = jwt.decode(
            token,
            secret,
            algorithms=["HS256"]
        )

        user_id = payload.get("user_id") or payload.get("id")

        if user_id is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid token payload"
            )

        return int(user_id)

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid authentication token"
        )


# Generate AI Response
@ai_bp.post("/chat", response_model=ChatResponse)
def chat_with_ai(
    request: ChatRequest,
    user_id: int = Depends(get_current_user)
):
    try:
        reply = generate_ai_response(
            request.chat_id,
            user_id,
            request.message
        )

        return {"reply": reply}

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except Exception as error:
        print("\n========== AI CHAT ERROR ==========")
        print(f"Error Type: {type(error).__name__}")
        print(f"Error Message: {error}")
        traceback.print_exc()
        print("===================================\n")

        raise HTTPException(
            status_code=502,
            detail="Unable to generate AI response"
        )


# Upload Document
@ai_bp.post("/upload")
async def upload_document(
    chat_id: int = Form(...),
    file: UploadFile = File(...),
    user_id: int = Depends(get_current_user)
):
    try:
        allowed_extensions = {".pdf", ".docx", ".txt"}

        file_extension = Path(file.filename).suffix.lower()

        if file_extension not in allowed_extensions:
            raise HTTPException(
                status_code=400,
                detail="Only PDF, DOCX and TXT files are allowed"
            )

        file_content = await file.read()

        if not file_content:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty"
            )

        max_file_size = 5 * 1024 * 1024

        if len(file_content) > max_file_size:
            raise HTTPException(
                status_code=400,
                detail="File size must be less than 5 MB"
            )

        result = process_uploaded_document(
            chat_id,
            user_id,
            file.filename,
            file_content
        )

        return {
            "message": "Document uploaded successfully",
            "filename": file.filename,
            "details": result
        }

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except Exception as error:
        print("\n========== DOCUMENT UPLOAD ERROR ==========")
        print(f"Error Type: {type(error).__name__}")
        print(f"Error Message: {error}")
        traceback.print_exc()
        print("===========================================\n")

        raise HTTPException(
            status_code=500,
            detail="Unable to upload document"
        )

    finally:
        await file.close()


# Get Chat History
@ai_bp.get(
    "/history/{chat_id}",
    response_model=ChatHistoryResponse
)
def get_history(
    chat_id: int,
    user_id: int = Depends(get_current_user)
):
    try:
        messages = get_chat_history(
            chat_id,
            user_id
        )

        return {"messages": messages}

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except Exception as error:
        print("\n========== CHAT HISTORY ERROR ==========")
        print(f"Error Type: {type(error).__name__}")
        print(f"Error Message: {error}")
        traceback.print_exc()
        print("========================================\n")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve chat history"
        )
