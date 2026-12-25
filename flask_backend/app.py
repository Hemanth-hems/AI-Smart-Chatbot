import os

from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

from routes.auth_routes import auth_bp
from routes.chat_routes import chat_bp


# Load root .env file
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(os.path.join(ROOT_DIR, ".env"))


app = Flask(__name__)


# CORS configuration
CORS(
    app,
    resources={
        r"/api/.*": {
            "origins": [
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "https://ai-smart-chatbot-frontend.onrender.com"
            ]
        }
    },
    allow_headers=["Content-Type", "Authorization"],
    methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
)


# Register API blueprints
app.register_blueprint(
    auth_bp,
    url_prefix="/api/auth"
)

app.register_blueprint(
    chat_bp,
    url_prefix="/api/chats"
)


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "AI Smart Chatbot Flask API is running"
    })


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5000)),
        debug=False
    )
