"""Проверка подключения к MySQL кофейни: подсчёт позиций в меню."""

import os
from pathlib import Path

import pymysql
from dotenv import load_dotenv


def count_menu_items() -> int:
    """Возвращает количество активных позиций в представлении v_menu_client.

    Параметры подключения загружаются из файла notpasvord.env
    (переменные DB_HOST, DB_USER, DB_PASS, DB_NAME).

    Returns:
        int: число позиций в меню кофейни.

    Raises:
        pymysql.err.OperationalError: если не удалось подключиться к БД.
    """
    env_path = Path(__file__).resolve().parent.parent / "notpasvord.env"
    load_dotenv(dotenv_path=env_path)

    conn = pymysql.connect(
        host=os.getenv("DB_HOST", "127.0.0.1"),
        user=os.getenv("DB_USER", "ilya"),
        password=os.getenv("DB_PASS", "132435"),
        database=os.getenv("DB_NAME", "cafe_db"),
        charset="utf8mb4",
    )

    try:
        with conn.cursor() as cur:
            cur.execute("SELECT COUNT(*) FROM v_menu_client")
            return cur.fetchone()[0]
    finally:
        conn.close()


if __name__ == "__main__":
    print("Позиций в меню кофейни:", count_menu_items())
