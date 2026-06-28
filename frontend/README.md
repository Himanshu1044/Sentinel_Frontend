# Sentinel Frontend

A dark-themed React frontend for the Sentinel Real-Time Crime & Incident Reporting Platform.

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Edit `.env` and set `VITE_API_URL` to your backend URL (default: `http://localhost:5000`).

### 3. Start the dev server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build for production
```bash
npm run build
npm run preview
```

## Features
- JWT authentication (login / register) with exact error messages
- Real-time incident feed via Socket.io
- Report incidents with image evidence upload (drag & drop, max 5MB, JPG/PNG/WEBP)
- Paginated, filtered, and sorted incident list
- My Reports page with inline delete
- Admin stats dashboard with visual breakdown
- Admin moderation queue (approve / reject)
- Live connection indicator
- Fully responsive (mobile sidebar + desktop sidebar)

## Tech Stack
- React 18 + Vite
- React Router v6
- Tailwind CSS
- Socket.io Client
- Axios
- react-hot-toast
- lucide-react

## Environment Variables
| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend base URL | `http://localhost:5000` |
