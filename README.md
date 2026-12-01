# URL Shortener

## Tech Stack

```
url-shortener/
├── applications/web/    # React + React Router v7
└── libs/engine/         # Domain logic
```

| Technology                                    | Description                                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| [pnpm](https://pnpm.io/)                      | Fast, disk-efficient package manager with built-in monorepo support via workspaces                |
| [Turbo](https://turbo.build/)                 | High-performance build system for monorepos. Runs tasks in parallel and caches results            |
| [React](https://react.dev/)                   | Library for building user interfaces with components                                              |
| [React Router v7](https://reactrouter.com/)   | Full-stack React framework. Handles routing, data loading (loaders), mutations (actions), and SSR |
| [TypeScript](https://www.typescriptlang.org/) | Typed superset of JavaScript for catching errors at compile time                                  |
| [Tailwind CSS](https://tailwindcss.com/)      | Utility-first CSS framework for rapid UI development                                              |
| [Vite](https://vite.dev/)                     | Fast build tool and dev server with hot module replacement                                        |

## Local Setup

Requires Node 20+ and pnpm 10 (the version is pinned in `package.json`; `corepack enable` or `npm i -g pnpm@10.20.0`).

```bash
pnpm install
cp .env.example .env
pnpm db:migrate   # creates the SQLite database (applications/web/prisma/dev.db)
pnpm dev
```

Open `http://localhost:5173`

### Environment variables

| Variable       | Example                 | Description                                                  |
| -------------- | ----------------------- | ------------------------------------------------------------ |
| `PUBLIC_URL`   | `http://localhost:5173` | Origin used to build the short links. Required.              |
| `DATABASE_URL` | `file:./dev.db`         | SQLite file (relative to `applications/web/prisma/`). Required. |

The server refuses to start if either is missing or invalid.

### Tests

```bash
pnpm test        # unit + integration tests
pnpm typecheck
```

## Docker Setup

```bash
docker compose up --build
```

Open `http://localhost:3000`

- Pending database migrations are applied automatically when the container starts.
- The SQLite database is stored in the `db-data` Docker volume, so links and click counts survive restarts and rebuilds.
- To stop and keep the data: `docker compose down`. To stop and delete the data: `docker compose down -v`.
- At the main page, you will have a "Shorten" link to allow you tho shorten an specific URL, and a "Links" link that lists all shortened links, its destination (original URL), its number of clicks, created time and last clicked time.
