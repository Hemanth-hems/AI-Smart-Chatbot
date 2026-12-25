
from database.db import get_db_connection


def create_user(name, email, password_hash):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        query = """
            INSERT INTO users (name, email, password)
            VALUES (%s, %s, %s)
            RETURNING id
        """

        cursor.execute(query, (name, email, password_hash))
        user_id = cursor.fetchone()["id"]
        connection.commit()

        return {
            "id": user_id,
            "name": name,
            "email": email
        }

    finally:
        cursor.close()
        connection.close()


def get_user_by_email(email):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "SELECT * FROM users WHERE email = %s",
            (email,)
        )

        return cursor.fetchone()

    finally:
        cursor.close()
        connection.close()


def get_user_by_id(user_id):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "SELECT id, name, email FROM users WHERE id = %s",
            (user_id,)
        )

        return cursor.fetchone()

    finally:
        cursor.close()
        connection.close()
