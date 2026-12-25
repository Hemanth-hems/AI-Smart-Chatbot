
import os
import psycopg2
from psycopg2.extras import RealDictCursor


def get_db_connection():
    try:
        database_url = os.getenv("DATABASE_URL")

        if not database_url:
            raise RuntimeError("DATABASE_URL is not configured")

        connection = psycopg2.connect(
            database_url,
            cursor_factory=RealDictCursor
        )

        return connection

    except Exception as error:
        print("Database connection error:", error)
        raise


def init_db():
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(150) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        connection.commit()
        print("Users table created successfully")

    finally:
        cursor.close()
        connection.close()
