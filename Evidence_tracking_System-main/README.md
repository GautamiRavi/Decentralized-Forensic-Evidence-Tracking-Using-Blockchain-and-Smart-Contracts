# Decentralized Forensic Evidence Tracking

Clean implementation workspace for the final-year project. The old `evidence-tracker.zip` project remains a reference prototype; this repository is the production-oriented build.

## Workspace layout

```text
apps/api        TypeScript backend, APIs, workflow rules, blockchain event sync
apps/web        React frontend and role-based dashboards
contracts       Solidity contracts and Hardhat tests
database        PostgreSQL schema and future migrations
docs            Architecture and project documentation
```

## Stage 2 status

- [x] Monorepo workspace scaffolded
- [x] PostgreSQL and MinIO local services defined
- [x] API and web application entry points created
- [x] Environment variable template supplied
- [ ] Dependencies installed
- [ ] Database initialized

## Local setup (next action)

1. Copy `.env.example` to `.env` and fill values only on your computer.
2. Install Node dependencies with `npm install` from this folder.
3. Start PostgreSQL and MinIO with `docker compose up -d`.
4. Run `npm run dev` to start the API and web app.

Do not commit `.env`, private keys, MetaMask seed phrases, or uploaded evidence files.
