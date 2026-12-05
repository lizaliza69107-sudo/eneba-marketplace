FROM node:22-alpine AS frontend
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM php:8.4-cli-alpine
RUN apk add --no-cache postgresql-libs postgresql-client \
    && apk add --no-cache --virtual .build-deps $PHPIZE_DEPS postgresql-dev \
    && docker-php-ext-install pdo_pgsql \
    && apk del .build-deps
WORKDIR /var/www
COPY backend /var/www/backend
COPY --from=frontend /app/dist /var/www/frontend/dist
COPY docker/start.sh /start.sh
RUN chmod +x /start.sh
ENV PORT=8080
EXPOSE 8080
CMD ["/start.sh"]
