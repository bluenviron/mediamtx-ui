# Build stage: compiles the static SvelteKit bundle.
FROM node:26-alpine AS build

WORKDIR /app

# Node 26 no longer ships corepack; install the pnpm version pinned in
# package.json (packageManager field) directly.
RUN npm install -g pnpm@12.28.0

# Install dependencies first to leverage the Docker layer cache.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

# Environment variables baked into the bundle at build time.
ARG PRIVATE_DEV_PORT
ARG PRIVATE_MEDIAMTX_HOST
ARG PUBLIC_LIVE_PROTOCOL
ARG PUBLIC_STREAMS_ROWS
ARG PUBLIC_STREAMS_COLUMNS
ARG PUBLIC_MEDIAMTX_HOST
ARG PUBLIC_MEDIAMTX_RTSP_PORT
ARG PUBLIC_MEDIAMTX_RTMP_PORT
ARG PUBLIC_MEDIAMTX_SRT_PORT
ARG PUBLIC_VIEWS

ENV PRIVATE_DEV_PORT=$PRIVATE_DEV_PORT \
	PRIVATE_MEDIAMTX_HOST=$PRIVATE_MEDIAMTX_HOST \
	PUBLIC_LIVE_PROTOCOL=$PUBLIC_LIVE_PROTOCOL \
	PUBLIC_STREAMS_ROWS=$PUBLIC_STREAMS_ROWS \
	PUBLIC_STREAMS_COLUMNS=$PUBLIC_STREAMS_COLUMNS \
	PUBLIC_MEDIAMTX_HOST=$PUBLIC_MEDIAMTX_HOST \
	PUBLIC_MEDIAMTX_RTSP_PORT=$PUBLIC_MEDIAMTX_RTSP_PORT \
	PUBLIC_MEDIAMTX_RTMP_PORT=$PUBLIC_MEDIAMTX_RTMP_PORT \
	PUBLIC_MEDIAMTX_SRT_PORT=$PUBLIC_MEDIAMTX_SRT_PORT \
	PUBLIC_VIEWS=$PUBLIC_VIEWS

RUN pnpm build

# Serve stage: the app is built with base path /ui.
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html/ui

EXPOSE 80