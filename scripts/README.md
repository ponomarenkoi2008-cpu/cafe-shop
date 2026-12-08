# Cafe Shop API (`cafe-automation`)

REST API и набор служебных скриптов для автоматизации работы кофейни: получение актуального меню, регистрация заказов в базе данных MySQL и формирование статистики продаж по категориям. Сервис предназначен для интеграции клиентского интерфейса, кассовых модулей и учётных систем кофейни.

## Технологии

* **Backend:** Node.js, Express
* **База данных:** MySQL (`mysql2`)
* **Скрипты и утилиты:** Python 3 (`pymysql`, `python-dotenv`, `requests`), Bash, PowerShell
* **Документация:** JSDoc, docstring (`pydoc`), OpenAPI 3.0, Swagger UI (`swagger-ui-express`, `js-yaml`)

## Требования

* Ubuntu Server (или любая Linux/Windows-среда с поддержкой Node.js и Python)
* Node.js (v18+) и npm
* Python 3 и `venv`
* MySQL Server (v8.0+)
* Git

## Установка

1. Клонируйте репозиторий и перейдите в папку проекта:
   ```bash
   git clone git@github.com:ponomarenkoi2008-cpu/shop.git
   cd shop
   ```

2. Установите зависимости Node.js:
   ```bash
   npm install
   ```

3. Создайте виртуальное окружение Python и установите необходимые пакеты:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   pip install pymysql python-dotenv requests
   ```

## Настройка

1. Создайте базу данных `cafe_db` и пользователя MySQL (или используйте свои учётные данные):
   ```sql
   CREATE DATABASE IF NOT EXISTS cafe_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER IF NOT EXISTS 'ilya'@'127.0.0.1' IDENTIFIED BY '132435';
   GRANT ALL PRIVILEGES ON cafe_db.* TO 'ilya'@'127.0.0.1';
   FLUSH PRIVILEGES;
   ```

2. Настройте файл переменных окружения `notpasvord.env` в корне проекта (проверьте параметры подключения к БД и порт сервера):
   ```env
   DB_HOST=127.0.0.1
   DB_USER=ilya
   DB_PASS=132435
   DB_NAME=cafe_db
   PORT=3000
   ```

3. Разверните структуру таблиц, представлений (`v_menu_client`, `v_category_sales_stats`) и хранимых процедур (`sp_create_order`) в базе `cafe_db` из SQL-скриптов проекта (папка `db/`), если они ещё не применены.

4. Проверьте подключение к базе данных с помощью Python-утилиты:
   ```bash
   source .venv/bin/activate
   python tools/db_check.py
   ```

## Запуск

* **Обычный запуск сервера:**
  ```bash
  npm start
  ```
* **Запуск в режиме разработки (с автоперезапуском при изменении файлов):**
  ```bash
  npm run dev
  ```

После запуска сервер доступен по адресу `http://localhost:3000` (или на порту `PORT`, указанном в `notpasvord.env`).

## API

Интерактивная документация **Swagger UI** доступна в браузере после запуска сервера по адресу: **`http://localhost:3000/docs`**.

| Метод | Путь | Описание |
|---|---|---|
| `GET` | `/` | Приветственная информация о кофейне и список категорий |
| `GET` | `/api/menu` | Получение актуального меню из представления `v_menu_client` |
| `POST` | `/api/orders` | Оформление нового заказа (`order_type`: `"В зале"` или `"На вынос"`) |
| `GET` | `/api/stats` | Аналитический отчёт по продажам из `v_category_sales_stats` |
| `GET` | `/health` | Проверка работоспособности сервера и времени работы (`uptime`) |
| `GET` | `/about` | Краткая текстовая справка об API |
| `GET` | `/version` | Текущее имя сервиса и версия API |
| `GET` | `/docs` | Интерактивная документация Swagger UI (OpenAPI 3.0) |

## Документация кода

* **JSDoc (JavaScript):** комментарии добавлены в `src/db.js` и `src/menu.js`. Для генерации HTML-документации выполните:
  ```bash
  npx jsdoc src -r -d docs/jsdoc
  ```
* **Docstring (Python):** просмотр встроенной справки по скрипту проверки БД:
  ```bash
  cd tools && python -m pydoc db_check
  ```

## Структура проекта

* `src/` — исходный код сервера на Express (`server.js` — маршруты и запуск; `db.js` — пул подключений MySQL; `menu.js` — запросы к БД)
* `docs/` — спецификация API (`openapi.yaml`) и диаграммы архитектуры/БД
* `tools/` — служебные скрипты на Python и Bash (проверка БД `db_check.py`, интеграция с поставщиками, резервное копирование)
* `notpasvord.env` — файл конфигурации и параметров подключения к БД
* `package.json` — зависимости и npm-скрипты проекта

## Диаграммы проекта

* `docs/...` — ER-диаграмма базы данных кофейни и схема взаимодействия модулей (из Практики 9).

## Команда

* **Пономаренко Илья Владимирович** — [@ponomarenkoi2008-cpu](https://github.com)
