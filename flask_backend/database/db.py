
import os
import psycopg2
from psycopg2.extras import RealDictCursor


def get_db_connection():
    try:
        database_url = os.getenv("DATABASE_URL")

        if not database_url:
            raise RuntimeError("DATABASE_URL is not configured.")

        connection = psycopg2.connect(
            database_url,
            cursor_factory=RealDictCursor
        )

        return connection

    except Exception as error:
        print("Database connection error:", error)
        raise
