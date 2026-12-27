#!/bin/sh
set -eu

cd /var/www/html

if [ ! -f vendor/autoload.php ]; then
  composer install --no-interaction --prefer-dist
fi

if [ ! -f .env ]; then
  echo "Missing backend/.env. Copy backend/.env.example to backend/.env before starting the container."
  exit 1
fi

# --no-reload is required in Docker so Compose environment variables such as
# DB_HOST and REDIS_HOST are passed through to the PHP built-in server.
exec php artisan serve --host=0.0.0.0 --port=8000 --no-reload
