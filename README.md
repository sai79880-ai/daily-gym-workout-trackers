# App

Exported from DevFlowHub.

# Run and deploy

Built with DevFlowHub (Next.js).

## Run locally

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

## Database

This app uses PostgreSQL. On DevFlowHub it runs on its own AWS Aurora PostgreSQL database.
To run it elsewhere, create any PostgreSQL 14+ database and set `DATABASE_URL`.

## Deploy

- **DevFlowHub**: press Publish in the workspace. You get HTTPS, a database and an optional custom domain.
- **Anywhere else**: any Node host works (Vercel, Render, Railway, AWS, a VPS).
  Build with `npm run build`, start with `npm start`, and set the variables from `.env.example`.
