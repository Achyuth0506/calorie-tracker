# 🥗 Calorie Tracker

A full-stack calorie tracking platform with secure authentication, personalized calorie targets, meal logging, nutrition analytics, and weight progress tracking.

Built with NestJS, Prisma, PostgreSQL, and Next.js.

---

## ✨ Features

- **Secure Authentication**
  - JWT-based auth with hashed password storage
  - Protected API routes and session handling
- **Personalized Calorie Targets**
  - Daily targets derived from age, weight, height, activity level, and goal
  - Targets recalculate as profile data changes
- **Meal Logging**
  - Log meals by type (breakfast, lunch, dinner, snacks)
  - Per-meal macro breakdown: calories, protein, carbs, fat
- **Nutrition Analytics**
  - Daily and weekly intake summaries
  - Macro distribution and target-vs-actual comparison
- **Weight Progress Tracking**
  - Weight entries over time with trend visualization
  - Progress measured against the user's stated goal

---

## 🏗️ Architecture

```mermaid
flowchart LR
    A[Next.js Frontend] -->|REST| B[NestJS API]
    B --> C[Prisma ORM]
    C --> D[(PostgreSQL)]
    B --> E[Auth Module<br/>JWT]
    B --> F[Analytics Module]

    style A fill:#e3f2fd,stroke:#1565c0
    style B fill:#ffebee,stroke:#c62828
    style D fill:#e8f5e9,stroke:#2e7d32
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, TypeScript |
| Backend | NestJS, TypeScript |
| ORM | Prisma |
| Database | PostgreSQL |
| Infrastructure | Docker Compose |

---

## 📂 Project Structure

```
calorie-tracker/
├── backend/              # NestJS API
│   ├── src/              # Modules, controllers, services
│   ├── prisma/           # Schema and migrations
│   └── package.json
├── frontend/             # Next.js application
│   ├── app/              # Routes and pages
│   ├── components/       # Shared UI components
│   └── package.json
├── docker-compose.yml    # Postgres and service orchestration
└── .gitignore
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or higher
- Docker and Docker Compose
- PostgreSQL (or use the containerized instance)

### 1. Clone the repository

```bash
git clone https://github.com/Achyuth0506/calorie-tracker.git
cd calorie-tracker
```

### 2. Configure environment variables

Create a `.env` file in the `backend/` directory:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/calorie_tracker"
JWT_SECRET="your-secret-here"
PORT=3001
```

Create a `.env.local` file in the `frontend/` directory:

```env
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

### 3. Start the database

```bash
docker-compose up -d
```

### 4. Run database migrations

```bash
cd backend
npm install
npx prisma migrate dev
npx prisma generate
```

### 5. Start the backend

```bash
npm run start:dev
```

The API runs at `http://localhost:3001`.

### 6. Start the frontend

```bash
cd ../frontend
npm install
npm run dev
```

The app runs at `http://localhost:3000`.

---

## 📡 API Overview

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Create a new account |
| `POST` | `/auth/login` | Authenticate and receive a token |
| `GET` | `/users/profile` | Fetch the current user's profile |
| `PATCH` | `/users/profile` | Update profile and recalculate targets |
| `POST` | `/meals` | Log a meal entry |
| `GET` | `/meals` | List meals, filterable by date |
| `DELETE` | `/meals/:id` | Remove a meal entry |
| `POST` | `/weight` | Record a weight entry |
| `GET` | `/weight` | Retrieve weight history |
| `GET` | `/analytics/summary` | Daily and weekly intake summary |

---

## 🗄️ Data Model

```mermaid
erDiagram
    USER ||--o{ MEAL : logs
    USER ||--o{ WEIGHT_ENTRY : records
    USER {
        string id
        string email
        string passwordHash
        int    dailyCalorieTarget
    }
    MEAL {
        string id
        string userId
        string mealType
        int    calories
        float  protein
        float  carbs
        float  fat
        date   loggedAt
    }
    WEIGHT_ENTRY {
        string id
        string userId
        float  weightKg
        date   recordedAt
    }
```

---

## 🧪 Testing

```bash
# Backend unit tests
cd backend
npm run test

# Backend end-to-end tests
npm run test:e2e
```

---

## 🗺️ Roadmap

- [ ] Barcode scanning for packaged foods
- [ ] Third-party nutrition database integration
- [ ] Recipe builder with saved custom meals
- [ ] Data export to CSV

---

## 📄 License

MIT
