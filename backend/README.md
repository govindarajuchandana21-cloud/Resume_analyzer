# Backend

## Setup

- Copy `.env` from `.env.example` if exists, or ensure `DATABASE_URL` is set.
- Run Postgres via Docker Compose:

```bash
docker compose up -d
```

- Install deps and run migrations:

```bash
npm install
npm run prisma:migrate
npm run prisma:generate
npx ts-node src/../prisma/seed.ts
```

- Start dev server:

```bash
npm run dev
```