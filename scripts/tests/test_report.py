"""Тесты отчёта tools/report.py."""

from decimal import Decimal, InvalidOperation
import pytest
from dotenv import load_dotenv
from tools import report


@pytest.fixture
def temp_env(tmp_path, monkeypatch):
    """Временный .env: подменяем загрузку файла на наш каталог."""
    env_path = tmp_path / "notpasvord.env"
    env_path.write_text("DB_NAME=cafe_test\nDB_HOST=127.0.0.1\n", encoding="utf-8")
    monkeypatch.setattr(report, "load_dotenv", lambda *a, **k: load_dotenv(env_path, override=True))
    monkeypatch.delenv("DB_NAME", raising=False)
    return env_path


@pytest.fixture
def fake_db(monkeypatch):
    """Подменяет подключение к MySQL; данные задаёт сам тест."""

    class FakeCursor:
        def __init__(self, category_row, rows):
            self.category_row = category_row
            self.rows = rows

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def execute(self, sql, params=()):
            pass

        def fetchone(self):
            return self.category_row

        def fetchall(self):
            return self.rows

    class FakeConn:
        def __init__(self, category_row, rows):
            self.category_row = category_row
            self.rows = rows

        def cursor(self):
            return FakeCursor(self.category_row, self.rows)

        def close(self):
            pass

    state = ((1,), [("Капучино", "180.00")])
    fake_db.state = state
    monkeypatch.setattr(report.pymysql, "connect", lambda **kw: FakeConn(*fake_db.state))
    return fake_db


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("450.00", Decimal("450.00")),
        ("1 200,50", Decimal("1200.50")),
        ("\u00a01\u00a0234,5", Decimal("1234.5")),
        (450, Decimal("450")),
        (Decimal("99.99"), Decimal("99.99")),
    ],
)
def test_parse_price(text, expected):
    assert report.parse_price(text) == expected


@pytest.mark.parametrize("bad", ["", "abc", "12,3,4"])
def test_parse_price_raises(bad):
    with pytest.raises(InvalidOperation):
        report.parse_price(bad)


@pytest.mark.parametrize(
    ("amount", "expected"),
    [
        (Decimal("1234.5"), "1 234,50 ₽"),
        (Decimal("0"), "0,00 ₽"),
        (Decimal("1000000.999"), "1 000 001,00 ₽"),
    ],
)
def test_format_money(amount, expected):
    assert report.format_money(amount) == expected


def test_average_price():
    prices = [Decimal("100"), Decimal("200"), Decimal("300")]
    assert report.average_price(prices) == Decimal("200")


def test_average_price_empty():
    assert report.average_price([]) == Decimal("0")


def test_load_config_reads_env_file(temp_env):
    config = report.load_config()
    assert config["database"] == "cafe_test"
    assert config["host"] == "127.0.0.1"
    assert config["charset"] == "utf8mb4"


def test_build_report_empty():
    lines = report.build_report([], "Empty")
    assert "Товаров не найдено" in lines


def test_build_report_counts():
    lines = report.build_report([("Капучино", "180.00"), ("Латте", "220.50")])
    assert "Товаров: 2" in lines
    assert any("Средняя цена" in line for line in lines)


def test_build_report_title_has_category():
    lines = report.build_report([("Капучино", "180.00")], "Кофе")
    assert lines[0] == "Отчёт по меню кофейни: Кофе"


def test_main_prints_report(fake_db, capsys):
    assert report.main(["report.py"]) == 0
    out = capsys.readouterr().out
    assert "Товаров: 1" in out
    assert "180,00" in out


def test_main_unknown_category(fake_db, capsys):
    fake_db.state = (None, [])
    assert report.main(["report.py", "Flowers"]) == 1
    assert "не найдена" in capsys.readouterr().out


def test_category_exists_when_cursor_returns_none(fake_db):
    fake_db.state = (None, [])
    conn = report.pymysql.connect()
    assert report.category_exists(conn, "Кофе") is False
