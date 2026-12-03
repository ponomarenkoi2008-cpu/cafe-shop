import os
from pathlib import Path
import pymysql
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent.parent / "notpasvord.env"
load_dotenv(dotenv_path=env_path)

conn = pymysql.connect(
    host=os.getenv("DB_HOST", "127.0.0.1"),
    user="ilya",
    password=os.getenv("DB_PASS", "132435"),
    database=os.getenv("DB_NAME", "cafe_db"),
    charset="utf8mb4",
)

try:
    with conn.cursor() as cur:
        cur.execute("SELECT COUNT(*) FROM v_menu_client")
        print("Позиций в меню кофейни:", cur.fetchone()[0])
finally:
    conn.close()
