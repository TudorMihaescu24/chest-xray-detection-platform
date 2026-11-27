FROM node:22-alpine AS build
WORKDIR /app
ENV NX_DAEMON=false

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

COPY . .
RUN --mount=type=cache,target=/app/.nx npx nx build cxr-frontend

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/apps/cxr-frontend/browser /usr/share/nginx/html
EXPOSE 80
