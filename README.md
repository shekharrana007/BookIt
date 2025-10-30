# BookIt: Experiences & Slots

A fullstack booking app where users can browse travel experiences, select available slots, apply promo codes, and place bookings.

- Frontend: React + TypeScript (Vite) + TailwindCSS
- Backend: Node.js + Express + Prisma (SQLite)
- Deployment targets: Vercel (frontend) + Render/Railway (backend)

## Monorepo Structure

```
.
├─ server/           # Express + Prisma API
│  ├─ src/
│  ├─ prisma/
│  ├─ Dockerfile
│  ├─ render.yaml
│  ├─ package.json
│  └─ tsconfig.json
├─ web/              # React + Vite + Tailwind
│  ├─ src/
│  ├─ index.html
│  ├─ vercel.json
│  ├─ package.json
│  └─ tsconfig.json
└─ README.md
```

## Getting Started (Local)

Prerequisites: Node 18+, pnpm or npm, Git.

1) Install dependencies

```bash
# from repository root
cd server && npm install && cd ..
cd web && npm install && cd ..
```

2) Initialize DB and seed data

```bash
cd server
npx prisma migrate dev --name init
npm run seed
cd ..
```

3) Run backend

```bash
cd server
npm run dev
# API runs at http://localhost:4000
```

4) Run frontend

```bash
cd web
npm run dev
# App runs at http://localhost:5173
```

Create `web/.env` with:

```
VITE_API_BASE_URL=http://localhost:4000
```

## API Overview

- GET `/experiences` → List experiences
- GET `/experiences/:id` → Experience details with slots
- POST `/bookings` → Create a booking
- POST `/promo/validate` → Validate promo code

## Deployment

### Backend on Render

Option A: Deploy via `render.yaml`
- Connect your GitHub repo in Render.
- New + Blueprint → select this repo; Render will detect `server/render.yaml`.
- Ensure a Persistent Disk is created/mounted automatically to `server/prisma` (as in `render.yaml`).
- Environment variables:
  - `DATABASE_URL = file:./dev.db`
  - `PORT = 4000`

Option B: Manual Docker web service
- Create Web Service from repo folder `server/`.
- Use Docker; expose port 4000.
- Add a Persistent Disk mounted at `/app/prisma` for SQLite file.
- Env vars as above.

After first deploy (if needed), run migrations/seed by opening a shell or one-off command:
```
cd server
npx prisma migrate deploy
node dist/index.js # if container needs to warm cache
```
(Or add a temporary job to run `npx prisma migrate deploy`.)

### Frontend on Vercel
- Import the repo and select the `web` directory as the project root (or auto-detected).
- Set Environment Variable:
  - `VITE_API_BASE_URL = https://your-backend.onrender.com`
- Build Command: `npm run build` (default)
- Output Directory: `dist` (default)

Once deployed, visit the Vercel URL; it will call your Render backend.

## Notes

- SQLite is used for simplicity and portability. For production with heavy writes, consider Postgres/MySQL and update `schema.prisma` and `DATABASE_URL`.
- UI is responsive, includes loading/error/sold-out states, and mirrors typical booking flows.
- Images use public Unsplash links.
