
import os
import io
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from pypdf import PdfReader
from docx import Document

from database.db import get_db_connection

ROOT_DIR = Path(__file__).resolve().parents[2]
load_dotenv(ROOT_DIR / ".env")


def ensure_document_table(cursor):
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS messages (
            id SERIAL PRIMARY KEY,
            chat_id INTEGER NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
            role VARCHAR(20) NOT NULL,
            content TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chat_documents (
            id SERIAL PRIMARY KEY,
            chat_id INTEGER NOT NULL UNIQUE REFERENCES chats(id) ON DELETE CASCADE,
            user_id INTEGER NOT NULL,
            filename VARCHAR(255) NOT NULL,
            content TEXT NOT NULL,
            uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)


def extract_document_text(filename, file_content):
    extension = Path(filename).suffix.lower()

    if extension == ".pdf":
        pdf = PdfReader(io.BytesIO(file_content))
        text = "\n".join(
            page.extract_text() or "" for page in pdf.pages
        )

    elif extension == ".docx":
        document = Document(io.BytesIO(file_content))
        text = "\n".join(
            paragraph.text for paragraph in document.paragraphs
        )

    elif extension == ".txt":
        text = file_content.decode("utf-8-sig")

    else:
        raise ValueError("Unsupported document format")

    if not text.strip():
        raise ValueError("No readable text found in the uploaded document")

    return text[:100000]


def process_uploaded_document(chat_id, user_id, filename, file_content):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        ensure_document_table(cursor)

        cursor.execute(
            "SELECT id FROM chats WHERE id = %s AND user_id = %s",
            (chat_id, user_id)
        )

        if not cursor.fetchone():
            raise ValueError("Chat not found")

        extracted_text = extract_document_text(filename, file_content)

        cursor.execute("""
            INSERT INTO chat_documents
                (chat_id, user_id, filename, content)
            VALUES (%s, %s, %s, %s)
            ON CONFLICT (chat_id)
            DO UPDATE SET
                user_id = EXCLUDED.user_id,
                filename = EXCLUDED.filename,
                content = EXCLUDED.content,
                uploaded_at = CURRENT_TIMESTAMP
        """, (chat_id, user_id, filename, extracted_text))

        connection.commit()

        return {
            "filename": filename,
            "message": "Document processed successfully"
        }

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()


def generate_ai_response(chat_id, user_id, message):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        ensure_document_table(cursor)

        cursor.execute(
            "SELECT id FROM chats WHERE id = %s AND user_id = %s",
            (chat_id, user_id)
        )

        if not cursor.fetchone():
            raise ValueError("Chat not found")

        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise RuntimeError("GEMINI_API_KEY is missing")

        cursor.execute("""
            SELECT role, content
            FROM messages
            WHERE chat_id = %s
            ORDER BY id ASC
        """, (chat_id,))

        previous_messages = cursor.fetchall()

        conversation = [
            "You are a helpful AI assistant. "
            "Give clear, accurate and friendly answers."
        ]

        cursor.execute("""
            SELECT filename, content
            FROM chat_documents
            WHERE chat_id = %s AND user_id = %s
        """, (chat_id, user_id))

        document = cursor.fetchone()

        if document:
            conversation.append(
                f"Uploaded Document: {document['filename']}\n"
                f"Document Content:\n{document['content']}\n"
                "Answer document questions using this content."
            )

        for item in previous_messages:
            role = "User" if item["role"] == "user" else "Assistant"
            conversation.append(f"{role}: {item['content']}")

        conversation.append(f"User: {message}")

        client = genai.Client(api_key=api_key)

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents="\n\n".join(conversation)
        )

        reply = response.text

        if not reply:
            raise RuntimeError("Gemini returned an empty response")

        cursor.execute("""
            INSERT INTO messages (chat_id, role, content)
            VALUES (%s, %s, %s)
        """, (chat_id, "user", message))

        cursor.execute("""
            INSERT INTO messages (chat_id, role, content)
            VALUES (%s, %s, %s)
        """, (chat_id, "assistant", reply))

        cursor.execute("""
            UPDATE chats
            SET updated_at = CURRENT_TIMESTAMP
            WHERE id = %s
        """, (chat_id,))

        connection.commit()
        return reply

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()


def get_chat_history(chat_id, user_id):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        ensure_document_table(cursor)

        cursor.execute(
            "SELECT id FROM chats WHERE id = %s AND user_id = %s",
            (chat_id, user_id)
        )

        if not cursor.fetchone():
            raise ValueError("Chat not found")

        cursor.execute("""
            SELECT id, role, content, created_at
            FROM messages
            WHERE chat_id = %s
            ORDER BY id ASC
        """, (chat_id,))

        messages = cursor.fetchall()

        for item in messages:
            if item.get("created_at"):
                item["created_at"] = item["created_at"].isoformat()

        return messages

    finally:
        cursor.close()
        connection.close()
