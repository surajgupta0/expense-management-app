# Expense Management App

Production-oriented Splitwise-like expense management application.

Product requirements are documented in [docs/PRD.md](docs/PRD.md).

The implementation-ready product backlog is documented in [docs/product-backlog.md](docs/product-backlog.md).

## Stack

- Laravel 12 REST API
- React + TypeScript frontend
- PostgreSQL
- Redis
- Docker Compose
- Tailwind CSS and shadcn/ui

## Architecture

- Modular monolith
- REST API under `/api/v1`
- Financial balances using projections
- Money stored in integer minor units
- Secure authentication and authorization
- Transactional financial operations

## Current checkpoint

The application is Dockerized for local development.

- `postgres` and `redis` provide infrastructure.
- `backend` runs Laravel and connects to PostgreSQL and Redis by Docker service name.
- `frontend` runs Vite with hot reload.
- The existing PostgreSQL volume is preserved across Compose updates.

Health-check details remain in [docs/api-health.md](docs/api-health.md).

The product backlog working assumptions are confirmed. The next proposed engineering milestone is user registration and authentication, which is the first Phase 1 MVP capability in the PRD.

## Local development with Docker

Requirements:

- Docker Desktop with Compose
- Apple Silicon is supported through official multi-architecture images

Prepare environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Set `APP_KEY` in `backend/.env`:

```bash
cd backend
php artisan key:generate
```

If PHP is not installed on the host, generate the key after the backend container is running:

```bash
docker compose exec backend php artisan key:generate
```

Set `DB_PASSWORD` in `backend/.env` to the local PostgreSQL password used by Compose. Keep `DB_HOST=127.0.0.1` and `REDIS_HOST=127.0.0.1` in `backend/.env` for optional host-based development. Compose overrides those values to `postgres` and `redis` inside the backend container.

Start the full stack:

```bash
docker compose up --build
```

Services:

- Frontend: `http://127.0.0.1:5173`
- API: `http://127.0.0.1:8000`
- PostgreSQL: `127.0.0.1:5432`
- Redis: `127.0.0.1:6379`

The browser calls the API at `http://127.0.0.1:8000/api/v1`. That host URL is required because the frontend runs in the browser, not inside the Docker network.

Inside the backend container, Laravel uses `DB_HOST=postgres` and `REDIS_HOST=redis`. The container starts `php artisan serve --no-reload` so those Compose environment variables reach the PHP server. After changing `backend/.env`, restart the backend container:

```bash
docker compose restart backend
```

Stop the stack without deleting data:

```bash
docker compose down
```

Do not use `docker compose down -v` unless you intend to delete the local database volume.

## Optional host-based development

Infrastructure can still run alone:

```bash
docker compose up -d postgres redis
```

Then run Laravel and Vite on the host as before:

```bash
cd backend && php artisan serve --host=127.0.0.1 --port=8000
cd frontend && npm install && npm run dev
```

Stop any host processes using ports `8000` or `5173` before starting the containerized backend and frontend.

## Tests

```bash
cd backend && php artisan test
cd frontend && npm test
```

Inside Docker:

```bash
docker compose exec backend php artisan test
docker compose exec frontend npm test
```

## Secrets

Do not commit `.env` files, API keys, or credentials. Docker images exclude `.env` files. Local Docker defaults belong only in development configuration.
