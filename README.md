# Avante.AI

AI-powered marketing analytics and campaign management platform.

## Tech Stack

| Tier | Technology |
|---|---|
| Backend | ASP.NET Core 8 Web API (C#) |
| Frontend | Vite + React 18 (TypeScript) |
| Database | SQLite (local dev) / PostgreSQL (Docker/production) |
| Auth | JWT Bearer (HS256) |
| Styling | Tailwind CSS |

## Project Structure

```
├── Backend/          # ASP.NET Core Web API
│   ├── Controllers/  # API controllers
│   ├── Models/       # Entity & domain models
│   ├── DTOs/         # Data transfer objects
│   ├── Services/     # Business logic
│   ├── Data/         # DbContext & migrations
│   └── Program.cs    # Entry point
├── Frontend/         # Vite + React SPA
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── types/
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 20+](https://nodejs.org/) and npm
- (Optional) [Docker](https://www.docker.com/) and Docker Compose

## Getting Started

### 1. Clone and configure

```bash
cp .env.example .env
```

Review the `.env` file and update values as needed. The defaults work for local development.

### 2. Run the Backend

```bash
cd Backend
dotnet run
```

The API starts at **http://localhost:5000**.

Health check: `GET http://localhost:5000/api/health`

### 3. Run the Frontend

```bash
cd Frontend
npm install
npm run dev
```

The app opens at **http://localhost:5173**.

### Default Ports

| Service | Port |
|---|---|
| Backend API | 5000 |
| Frontend Dev Server | 5173 |
| PostgreSQL (Docker) | 5432 |

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@avante.ai | Admin123! |
| Manager | manager@avante.ai | Manager123! |

## Running with Docker

Start all services (backend, frontend, and PostgreSQL) with Docker Compose:

```bash
docker compose up --build
```

This starts:

- **Backend** at http://localhost:5000
- **Frontend** at http://localhost:5173
- **PostgreSQL** at localhost:5432

To stop:

```bash
docker compose down
```

To stop and remove volumes:

```bash
docker compose down -v
```

## API Overview

All API routes are prefixed with `/api/v1/`.

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/v1/auth/login | Authenticate and receive JWT |
| POST | /api/v1/auth/register | Register a new user |
| GET | /api/v1/campaigns | List campaigns |
| POST | /api/v1/campaigns | Create a campaign |
| GET | /api/v1/analytics/dashboard | Dashboard analytics |
| GET | /api/health | Health check |

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| DATABASE_URL | Database connection string | Data Source=avante.db |
| JWT_SECRET | JWT signing secret (min 64 chars) | (see .env.example) |
| JWT_ISSUER | JWT issuer claim | AvanteAPI |
| JWT_AUDIENCE | JWT audience claim | AvanteClient |
| ALLOWED_ORIGINS | CORS allowed origins (comma-separated) | http://localhost:5173 |
| VITE_API_URL | Backend API base URL for the frontend | http://localhost:5000 |

## License

This project is **private and proprietary**. All rights reserved.
