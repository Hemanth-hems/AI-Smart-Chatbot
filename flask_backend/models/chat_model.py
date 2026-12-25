
from database.db import get_db_connection


def create_chat(user_id, title):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO chats (user_id, title)
            VALUES (%s, %s)
            RETURNING id
            """,
            (user_id, title)
        )

        chat_id = cursor.fetchone()["id"]
        connection.commit()

        return {
            "id": chat_id,
            "title": title
        }

    finally:
        cursor.close()
        connection.close()


def get_all_chats(user_id):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            SELECT id, title, created_at, updated_at
            FROM chats
            WHERE user_id = %s
            ORDER BY updated_at DESC
            """,
            (user_id,)
        )

        return cursor.fetchall()

    finally:
        cursor.close()
        connection.close()


def get_chat_by_id(chat_id, user_id):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            SELECT id, title, created_at, updated_at
            FROM chats
            WHERE id = %s AND user_id = %s
            """,
            (chat_id, user_id)
        )

        return cursor.fetchone()

    finally:
        cursor.close()
        connection.close()


def update_chat(chat_id, user_id, title):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            UPDATE chats
            SET title = %s, updated_at = CURRENT_TIMESTAMP
            WHERE id = %s AND user_id = %s
            """,
            (title, chat_id, user_id)
        )

        connection.commit()
        return cursor.rowcount > 0

    finally:
        cursor.close()
        connection.close()


def delete_chat(chat_id, user_id):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            DELETE FROM chats
            WHERE id = %s AND user_id = %s
            """,
            (chat_id, user_id)
        )

        connection.commit()
        return cursor.rowcount > 0

    finally:
        cursor.close()
        connection.close()
