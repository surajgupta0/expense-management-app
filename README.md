# Expense Management App

Production-oriented Splitwise-like expense management application.

Product requirements are documented in [docs/PRD.md](docs/PRD.md).

## Stack

- Laravel 12 REST API
- React + TypeScript frontend
- PostgreSQL
- Redis
- Docker for local infrastructure
- Tailwind CSS and shadcn/ui

## Architecture

- Modular monolith
- REST API under `/api/v1`
- Financial balances using projections
- Money stored in integer minor units
- Secure authentication and authorization
- Transactional financial operations

## Current checkpoint

API connectivity health check is complete.

- `GET /api/v1/health` confirms the API process is reachable.
- `GET /api/v1/health/ready` confirms PostgreSQL and Redis are reachable.
- The frontend home page calls both endpoints and reports connection status.

See [docs/api-health.md](docs/api-health.md) for request and response details.

The next proposed engineering milestone is user registration and authentication, which is the first Phase 1 MVP capability in the PRD.

## Local development

Start infrastructure:

```bash
docker compose up -d
```

Backend:

```bash
cd backend
cp .env.example .env
php artisan key:generate
```

Set `DB_PASSWORD` in `backend/.env` to the local PostgreSQL password from `docker-compose.yml`, then:

```bash
php artisan serve --host=127.0.0.1 --port=8000
```

Frontend:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and the API at `http://127.0.0.1:8000`.

## Tests

```bash
cd backend && php artisan test
cd frontend && npm test
```

## Secrets

Do not commit `.env` files, API keys, or credentials. Local Docker defaults belong only in development configuration.
