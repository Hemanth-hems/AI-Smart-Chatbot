from flask import Blueprint, request, jsonify

from services.auth_service import (
    register_user,
    login_user
)

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not name or not email or not password:
        return jsonify({
            "message": "All fields are required"
        }), 400

    if len(password) < 8:
        return jsonify({
            "message": "Password must contain at least 8 characters"
        }), 400

    try:
        user = register_user(name, email, password)

        if not user:
            return jsonify({
                "message": "Email is already registered"
            }), 409

        return jsonify({
            "message": "Registration successful",
            "user": user
        }), 201

    except Exception as error:
        print("Registration error:", error)
        return jsonify({
            "message": "Unable to register user"
        }), 500


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "message": "Email and password are required"
        }), 400

    try:
        result = login_user(email, password)

        if not result:
            return jsonify({
                "message": "Invalid email or password"
            }), 401

        return jsonify(result), 200

    except Exception as error:
        print("Login error:", error)
        return jsonify({
            "message": "Unable to login"
        }), 500