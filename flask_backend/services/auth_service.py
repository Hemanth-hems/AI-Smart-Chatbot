import os
import jwt

from functools import wraps
from datetime import datetime, timedelta, timezone
from flask import request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash

from models.user_model import (
    create_user,
    get_user_by_email
)


def register_user(name, email, password):
    existing_user = get_user_by_email(email)

    if existing_user:
        return None

    password_hash = generate_password_hash(password)

    return create_user(name, email, password_hash)


def login_user(email, password):
    user = get_user_by_email(email)

    if not user:
        return None

    if not check_password_hash(user["password"], password):
        return None

    secret = os.getenv("JWT_SECRET")

    if not secret:
        raise RuntimeError("JWT_SECRET is not configured.")

    token = jwt.encode(
        {
            "user_id": user["id"],
            "exp": datetime.now(timezone.utc) + timedelta(hours=24)
        },
        secret,
        algorithm="HS256"
    )

    return {
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"]
        }
    }


def token_required(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        authorization = request.headers.get("Authorization", "")

        if not authorization.startswith("Bearer "):
            return jsonify({"message": "Authentication token is missing"}), 401

        token = authorization.split(" ", 1)[1]

        try:
            secret = os.getenv("JWT_SECRET")

            if not secret:
                raise RuntimeError("JWT_SECRET is not configured.")

            payload = jwt.decode(
                token,
                secret,
                algorithms=["HS256"]
            )

            request.user_id = payload["user_id"]

        except jwt.ExpiredSignatureError:
            return jsonify({"message": "Token has expired"}), 401

        except jwt.InvalidTokenError:
            return jsonify({"message": "Invalid authentication token"}), 401

        return function(*args, **kwargs)

    return wrapper