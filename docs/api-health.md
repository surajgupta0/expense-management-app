# API health checks

These endpoints verify that the React app can reach the Laravel API and that required local dependencies are available.

## Liveness

`GET /api/v1/health`

Used by the frontend connectivity check. This endpoint does not query PostgreSQL or Redis.

Success `200`:

```json
{
  "status": "success",
  "message": "Expense Management API is running"
}
```

## Readiness

`GET /api/v1/health/ready`

Checks PostgreSQL and Redis. The response never includes exception messages, connection strings, or credentials.

Success `200`:

```json
{
  "status": "success",
  "message": "Expense Management API is ready",
  "checks": {
    "database": "up",
    "redis": "up"
  }
}
```

Failure `503`:

```json
{
  "status": "error",
  "message": "Expense Management API is not ready",
  "checks": {
    "database": "up",
    "redis": "down"
  }
}
```

## CORS

Local frontend origins allowed by the API:

- `http://localhost:5173`
- `http://127.0.0.1:5173`

The frontend reads the API base URL from `VITE_API_URL`. If that variable is unset, it defaults to `http://127.0.0.1:8000/api/v1`.

## Laravel framework health

Laravel also exposes `GET /up` for framework-level process health. Application connectivity for this project uses the `/api/v1/health` endpoints above.
