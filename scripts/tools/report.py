"""Отчёт по каталогу кофейни: python tools/report.py [категория]."""

import logging
import os
import sys
from decimal import Decimal
from pathlib import Path
import pymysql
from dotenv import load_dotenv

logger = logging.getLogger("cafe.report")
DISCOUNT_PERCENT = Decimal("10")


def load_config() -> dict:
    """Параметры подключения из файла notpasvord.env и переменных окружения."""
    env_path = Path(__file__).resolve().parent.parent / "notpasvord.env"
    load_dotenv(dotenv_path=env_path)
    return {
        "host": os.getenv("DB_HOST", "127.0.0.1"),
        "user": os.getenv("DB_USER", "ilya"),
        "password": os.getenv("DB_PASS", ""),
        "database": os.environ["DB_NAME"],
        "charset": "utf8mb4",
    }


def category_exists(conn, name: str) -> bool:
    """Проверяет, существует ли категория в меню кофейни."""
    with conn.cursor() as cur:
        cur.execute(
            "SELECT COUNT(*) FROM v_menu_client WHERE category = %s",
            (name,),
        )
        row = cur.fetchone()
        if row is None:
            return False
        return row[0] > 0


def fetch_products(conn, category=None) -> list:
    """Выбирает позиции из представления v_menu_client."""
    sql = "SELECT name, price FROM v_menu_client"
    params = ()
    if category:
        sql += " WHERE category = %s"
        params = (category,)
    with conn.cursor() as cur:
        cur.execute(sql + " ORDER BY price", params)
        return list(cur.fetchall())


def parse_price(value) -> Decimal:
    """Приводит цену к Decimal."""
    if isinstance(value, Decimal):
        return value
    text = str(value).strip().replace("\u00a0", "").replace(" ", "").replace(",", ".")
    return Decimal(text)


def format_money(amount: Decimal) -> str:
    """Форматирует денежную сумму."""
    text = f"{amount:,.2f}"
    return text.replace(",", " ").replace(".", ",") + " ₽"


def average_price(prices: list) -> Decimal:
    """Считает среднюю цену без деления на ноль."""
    if not prices:
        return Decimal("0")
    return sum(prices) / len(prices)


def build_report(rows: list, category=None) -> list:
    """Формирует строки текстового отчёта."""
    title = "Отчёт по меню кофейни" + (f": {category}" if category else "")
    lines = [title, "=" * len(title)]
    if not rows:
        lines.append("Товаров не найдено")
        return lines

    prices = [parse_price(row[1]) for row in rows]
    lines.append(f"Товаров: {len(rows)}")
    lines.append(f"Сумма цен: {format_money(sum(prices))}")
    lines.append(f"Средняя цена: {format_money(average_price(prices))}")
    lines.append(f"Минимальная цена: {format_money(min(prices))}")
    return lines


def main(argv) -> int:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )
    category = argv[1] if len(argv) > 1 else None
    config = load_config()
    logger.info("Формирование отчёта по базе %s", config["database"])

    conn = pymysql.connect(**config)
    try:
        if category and not category_exists(conn, category):
            logger.warning("Категория «%s» не найдена", category)
            print(f"Категория «{category}» не найдена")
            return 1
        rows = fetch_products(conn, category)
    finally:
        conn.close()

    print("\n".join(build_report(rows, category)))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
