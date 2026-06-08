# URL Shortener Backend

Express 5 + TypeScript API for shortening and resolving URLs. Data is stored in MySQL via Prisma. Public redirects are handled by a separate Next.js frontend at `/:code`; this backend exposes JSON endpoints under `/api`.

## Prerequisites

- **Docker** (recommended — runs the full stack with one command)
- **Node.js** 22+ and **pnpm** 11.5.2 (only needed for local development on the host)

## Quick start (Docker)

Start the API, MySQL, and phpMyAdmin together:

```bash
docker compose up
```

Or run in the background:

```bash
docker compose up -d
```

| Service | URL / port |
|---------|------------|
| API | [http://localhost:3000](http://localhost:3000) |
| MySQL | `localhost:3306` |
| phpMyAdmin | [http://localhost:8081](http://localhost:8081) (host `db`, user `root`, password `root`) |

The API container runs migrations on startup (`pnpm db:deploy`) then starts the server. Its `DATABASE_URL` is set in `docker-compose.yml`, not from your host `.env`.

## Quick start (local development)

Run the API on the host with MySQL in Docker:

```bash
# 1. Install dependencies
pnpm install

# 2. Copy env file and edit if needed
cp .env.example .env

# 3. Start MySQL only
docker compose up -d db

# 4. Generate Prisma client and apply migrations
pnpm db:generate
pnpm db:migrate

# 5. Start dev server (rebuilds on file changes)
pnpm dev
```

The API listens at [http://localhost:3000](http://localhost:3000).

For a production-like local run:

```bash
pnpm build && pnpm start
```

## Environment variables

Copy [`.env.example`](.env.example) to `.env` and adjust as needed (local development only; Docker uses `docker-compose.yml`):

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | MySQL connection string. Use `127.0.0.1:3306` when the API runs on the host; use `db:3306` only inside Docker. |
| `PORT` | API listen port (default `3000`). |
| `BASE_URL` | Public frontend domain used to build `shortUrl` in responses (e.g. `http://localhost:3001` in dev—not the API host). |
| `NODE_ENV` | `development` locally; `production` in Docker. |

## API endpoints

### Shorten a URL

```bash
curl -X POST http://localhost:3000/api/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com"}'
```

**Response** `201`:

```json
{
  "shortCode": "abc123",
  "shortUrl": "http://localhost:3001/abc123"
}
```

`shortUrl` is built from `BASE_URL`, not the API host.

### Resolve a short code

```bash
curl http://localhost:3000/api/urls/abc123
```

**Response** `200`:

```json
{
  "originalUrl": "https://example.com"
}
```

Returns `404` if the code does not exist.

## Available scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Nodemon + rebuild on `src/` changes |
| `pnpm build` | TypeScript compile to `dist/` |
| `pnpm start` | Run compiled server |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:migrate` | Dev migrations (`prisma migrate dev`) |
| `pnpm db:deploy` | Production migrations (`prisma migrate deploy`) |
| `pnpm db:studio` | Open Prisma Studio GUI |
| `pnpm test` | Run Vitest (mocked Prisma, no DB required) |
| `pnpm test:watch` | Vitest in watch mode |

## Tests

```bash
pnpm test
```

Tests use a mocked Prisma client and do not require a running database. Use `pnpm test:watch` for iterative development.

## Troubleshooting

- **Migrations fail** — Ensure MySQL is healthy before migrating: `docker compose ps`. Wait for the `db` service healthcheck to pass.
- **Port conflicts** — Default ports are `3000` (API), `3306` (MySQL), and `8081` (phpMyAdmin). Stop conflicting services or change mappings in `docker-compose.yml`.
- **Prisma client errors** — Re-run `pnpm db:generate` after schema changes.
- **Wrong `shortUrl`** — `BASE_URL` must point at the frontend domain, not the API host.
