# UstaTJ

Платформа поиска и заказа услуг в Таджикистане.

## Стек

- Frontend: Next.js 14, TypeScript, Tailwind CSS, Framer Motion
- Backend: FastAPI, SQLAlchemy
- Database: Neon (PostgreSQL), локально SQLite или Docker Postgres
- Production: frontend на Vercel, backend на Railway, база на Neon
- Infra: Docker Compose, Nginx

## Локальный запуск без Docker

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Сайт: http://localhost:3000  
API: http://localhost:8000/api/docs

Публичный сайт: https://ustatj.vercel.app

## Production

Схема деплоя:

1. База данных — Neon. Backend берёт pooled `DATABASE_URL` с `sslmode=require`.
2. Backend — Railway, корень сервиса `backend`. Переменные: `DATABASE_URL`, `SECRET_KEY`, `CORS_ORIGINS`, `COOKIE_SECURE=true`, `COOKIE_SAMESITE=lax`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
3. Frontend — Vercel, Root Directory `frontend`. Переменная `BACKEND_INTERNAL_URL` должна указывать на публичный URL backend на Railway. `NEXT_PUBLIC_API_URL` оставьте пустым, чтобы браузер ходил на тот же origin.

`CORS_ORIGINS` должен содержать публичный адрес frontend на Vercel.

Примеры переменных: `.env.example`, `backend/.env.example`, `frontend/.env.example`.

## Docker

Скопируйте `.env.example` в `.env`, задайте свои пароли и выполните:

```bash
docker compose up --build
```

Сайт через Nginx: http://localhost

## Демо-доступ администратора

Локальные значения задаются в `.env`. Не используйте их в production.
