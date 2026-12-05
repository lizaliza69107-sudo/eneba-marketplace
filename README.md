# Game key marketplace

A small Eneba-style shop for learning the internship project. It has a React + TypeScript frontend, a PHP API, and a PostgreSQL database. Checkout is simulated: it stores an order and shows a demo key. No real payment is taken.

## What you need installed

- Node.js 20 or newer, with npm
- PHP 8.3 or newer, with the `pdo_pgsql` extension
- PostgreSQL 14 or newer

On this Mac the tools were installed with Homebrew under `/opt/homebrew`. New Terminal windows pick them up from `~/.zprofile`.

## Run it locally

From the project folder:

```bash
createdb marketplace
psql -d marketplace -f backend/database/setup.sql
php -S localhost:8000 -t backend/public
```

Leave that PHP process running. In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173/

The Vite dev server forwards `/api` to http://localhost:8000, so the browser only talks to port 5173. You do not need a `.env` file for this local setup. If `DATABASE_URL` is unset, PHP connects to `pgsql:host=127.0.0.1;port=5432;dbname=marketplace`.

`backend/database/setup.sql` is safe to run again. It creates missing tables and seed rows. It does not delete games, accounts, or orders.

Start PostgreSQL if it is not already running:

```bash
pg_ctl -D /opt/homebrew/var/postgresql@19 -l /opt/homebrew/var/postgresql@19/server.log start
```

## Try the shop

1. Home shows featured games, deals, and best sellers.
2. Store searches by name, filters by platform, and sorts the list. The count and Favorites button stay on each card.
3. A game page lists seller offers from the cheapest price.
4. Add an offer to the cart, change the quantity, or remove it. The cart is saved in this browser.
5. Checkout asks you to log in. Create an account with a password of at least 8 characters.
6. Place the simulated order and open Orders. The key starts with `SIMULATED-`.

Favorites are remembered until you refresh the page. The cart remains after a refresh.

## Test the API

With the PHP server running:

```bash
curl http://localhost:8000/api/home
curl http://localhost:8000/api/products
curl "http://localhost:8000/api/products?q=frost&platform=PlayStation"
curl http://localhost:8000/api/products/1
curl http://localhost:8000/api/products/1/offers
curl -i http://localhost:8000/api/orders
```

The last request should return `401` because orders require a logged-in session.

Check that the frontend still builds:

```bash
cd frontend
npm run build
```

## Environment

Copy the example only when the database is not on the default local address:

```bash
cp .env.example .env
```

`.env` is gitignored. Put the real password in the server environment, not in Git. The value is a PDO string:

```bash
export DATABASE_URL='pgsql:host=127.0.0.1;port=5432;dbname=marketplace;user=marketplace;password=change-me'
```

PHP reads `DATABASE_URL` when the API starts. There is no extra dotenv package.

## Deploy

This repository does not include a live URL. One practical setup is a single Linux server where nginx serves the built React app and PHP serves `/api`, with PostgreSQL on the same machine. The browser then uses one site address, so the login cookie works without extra CORS setup.

1. Install nginx, PHP-FPM with `pdo_pgsql`, Node.js, and PostgreSQL.
2. Create a database and a database user. Do not reuse a personal password from your laptop.
3. Load the schema:

```bash
psql "postgresql://marketplace:YOUR_PASSWORD@127.0.0.1:5432/marketplace" -f backend/database/setup.sql
```

4. Export `DATABASE_URL` for PHP-FPM. For example, in the pool environment:

```bash
env[DATABASE_URL] = pgsql:host=127.0.0.1;port=5432;dbname=marketplace;user=marketplace;password=YOUR_PASSWORD
```

5. Build the frontend on the server:

```bash
cd frontend
npm install
npm run build
```

6. Point nginx at `frontend/dist` for the pages and at `backend/public/index.php` for `/api`. Replace the socket path if your PHP version differs.

```nginx
server {
    listen 80;
    server_name your-domain.example;
    root /var/www/marketplace/frontend/dist;
    index index.html;

    location /api/ {
        include fastcgi_params;
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
        fastcgi_param SCRIPT_FILENAME /var/www/marketplace/backend/public/index.php;
        fastcgi_param SCRIPT_NAME /index.php;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

7. Add HTTPS before anyone else uses the site. Let's Encrypt's `certbot --nginx` is enough on Ubuntu.
8. Restart PHP-FPM and nginx. Open the site and repeat the shop steps above.

To preview that production shape on your Mac, without nginx:

```bash
cd frontend && npm run build
export DATABASE_URL='pgsql:host=127.0.0.1;port=5432;dbname=marketplace'
php -S localhost:8080 -t backend/public backend/public/router.php
```

Then open http://localhost:8080/

The built-in PHP server is fine for a class demo. Use nginx and PHP-FPM for a public server.
