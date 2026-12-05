#!/bin/sh
set -e

if [ -n "$DATABASE_URL" ]; then
  ready=0
  for attempt in 1 2 3 4 5 6 7 8 9 10; do
    if php /var/www/backend/bin/init-db.php; then
      ready=1
      break
    fi
    sleep 3
  done
  if [ "$ready" != 1 ]; then
    echo "Database setup failed" >&2
    exit 1
  fi
fi

exec php -S "0.0.0.0:${PORT:-8080}" -t /var/www/backend/public /var/www/backend/public/router.php
