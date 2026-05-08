# Notification Frontend

This frontend shows campus notifications in two views:

- `All Notifications`: full list with client-side filtering by type
- `Priority Inbox`: top notifications ranked by the backend priority algorithm

The app is built with React, TypeScript, Vite, and Material UI.

## Project Layout

- `notification_app_fe/`: frontend app
- `notification_app_be/`: Express + TypeScript backend API
- `logging_middleware/`: shared local logging package used by the backend

## Prerequisites

- Node.js 18+ with npm

## Environment Setup

Create these files before running the apps:

### Frontend

Copy `notification_app_fe/.env.example` to `notification_app_fe/.env`

```env
VITE_API_URL=http://localhost:8000/api
VITE_API_TOKEN=test-token-for-local
```

### Backend

Copy `notification_app_be/.env.example` to `notification_app_be/.env`

```env
PORT=8000
API_TOKEN=test-token-for-local
EXTERNAL_API_URL=http://4.224.186.213/evaluation-service/notifications
```

Notes:

- `API_TOKEN` should match the frontend `VITE_API_TOKEN`.
- If the external notifications API is unavailable, the backend falls back to mock notifications.

## Install Dependencies

```bash
cd notification_app_be
npm install

cd ../notification_app_fe
npm install
```

If PowerShell blocks `npm`, use `npm.cmd` instead.

## Run Locally

Start the backend:

```bash
cd notification_app_be
npm run dev
```

Start the frontend in a second terminal:

```bash
cd notification_app_fe
npm run dev
```

Default local URLs:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- Health check: `http://localhost:8000/api/health`

## Build

Frontend:

```bash
cd notification_app_fe
npm run build
```

Backend:

```bash
cd notification_app_be
npm run build
```

## App Routes

- `/`: all notifications
- `/priority`: prioritized notifications

## API Endpoints

- `GET /api/health`
- `GET /api/notifications`
- `GET /api/notifications/priority?limit=5`
