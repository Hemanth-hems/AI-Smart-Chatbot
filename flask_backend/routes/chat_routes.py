from flask import Blueprint, request, jsonify

from models.chat_model import (
    create_chat,
    get_all_chats,
    get_chat_by_id,
    update_chat,
    delete_chat
)

from services.auth_service import token_required

chat_bp = Blueprint("chats", __name__)


@chat_bp.route("", methods=["POST"])
@token_required
def add_chat():
    data = request.get_json(silent=True) or {}
    title = data.get("title", "New Chat").strip()

    if not title:
        title = "New Chat"

    try:
        chat = create_chat(request.user_id, title)

        return jsonify({
            "message": "Chat created successfully",
            "chat": chat
        }), 201

    except Exception as error:
        print("Create chat error:", error)
        return jsonify({
            "message": "Unable to create chat"
        }), 500


@chat_bp.route("", methods=["GET"])
@token_required
def list_chats():
    try:
        chats = get_all_chats(request.user_id)

        return jsonify({
            "chats": chats
        }), 200

    except Exception as error:
        print("Get chats error:", error)
        return jsonify({
            "message": "Unable to fetch chats"
        }), 500


@chat_bp.route("/<int:chat_id>", methods=["GET"])
@token_required
def get_chat(chat_id):
    try:
        chat = get_chat_by_id(chat_id, request.user_id)

        if not chat:
            return jsonify({
                "message": "Chat not found"
            }), 404

        return jsonify({
            "chat": chat
        }), 200

    except Exception as error:
        print("Get chat error:", error)
        return jsonify({
            "message": "Unable to fetch chat"
        }), 500


@chat_bp.route("/<int:chat_id>", methods=["PUT"])
@token_required
def rename_chat(chat_id):
    data = request.get_json(silent=True) or {}
    title = data.get("title", "").strip()

    if not title:
        return jsonify({
            "message": "Chat title is required"
        }), 400

    try:
        updated = update_chat(
            chat_id,
            request.user_id,
            title
        )

        if not updated:
            return jsonify({
                "message": "Chat not found or unchanged"
            }), 404

        return jsonify({
            "message": "Chat updated successfully"
        }), 200

    except Exception as error:
        print("Update chat error:", error)
        return jsonify({
            "message": "Unable to update chat"
        }), 500


@chat_bp.route("/<int:chat_id>", methods=["DELETE"])
@token_required
def remove_chat(chat_id):
    try:
        deleted = delete_chat(
            chat_id,
            request.user_id
        )

        if not deleted:
            return jsonify({
                "message": "Chat not found"
            }), 404

        return jsonify({
            "message": "Chat deleted successfully"
        }), 200

    except Exception as error:
        print("Delete chat error:", error)
        return jsonify({
            "message": "Unable to delete chat"
        }), 500