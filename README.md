# Kenya Cancer Trials Hub (KCTH)

The **Kenya Cancer Trials Hub (KCTH)** is a comprehensive full-stack application designed to connect patients, doctors, and researchers with cancer clinical trials in Kenya. The platform streamlines the matching process between patients and suitable trials based on conditions, location, and other medical criteria, while providing robust analytics for stakeholders.

## 🚀 Project Overview

The project is structured as a **monorepo** utilizing npm workspaces, separating the frontend and backend into distinct packages but allowing them to be managed and run collectively from the root directory.

### Key Features
- **Trial Discovery & Matching:** Search, filter, and view details for various cancer clinical trials.
- **Analytics Dashboard:** Visualize trial statuses, condition breakdowns, and geographical distribution using interactive charts and maps.
- **Data Synchronization:** Automated syncing capabilities for pulling clinical trials data.
- **User Personas:** Tailored experiences and dashboards for patients, researchers, and administrators (auth implementation in progress).
- **Interactive UI:** Smooth transitions, responsive design, and intuitive user interfaces.

## 🏗️ Architecture

```mermaid
graph TD
    subgraph Frontend [Frontend Application]
        UI[React UI] --> State[Zustand State]
        UI --> Routing[React Router]
        UI --> Maps[Leaflet]
        UI --> Charts[Recharts]
        State --> API_Client[Axios API Client]
    end

    subgraph Backend [Backend API Service]
        API_Client --> Router[Express Router]
        Router --> Middleware[Rate Limiter, Auth, Logging]
        Middleware --> Services[Business Logic Services]
        Services --> DB_Client[pg-pool]
        Services --> Sync[Cron Jobs for Data Sync]
    end

    subgraph Database [PostgreSQL Database]
        DB_Client --> Postgres[(PostgreSQL)]
    end
```

## 🛠️ Technology Stack

### Frontend (`packages/frontend`)
- **Framework:** React 18 with Vite
- **Styling:** Tailwind CSS & PostCSS
- **Animations:** Framer Motion & Lenis (Smooth Scrolling)
- **Routing:** React Router v6
- **State Management:** Zustand
- **Data Visualization:** Recharts (Charts) & Leaflet (Maps)
- **Network Requests:** Axios

### Backend (`packages/backend`)
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL (with `pg` package)
- **Logging & Monitoring:** Winston & Morgan
- **Security:** Helmet & Express Rate Limit
- **Scheduling:** Node-cron for background tasks/syncs
- **Testing:** Vitest & Supertest

## 📂 Project Structure

```text
kenya-cancer-trials-hub/
├── packages/
│   ├── backend/                 # Node.js / Express API
│   │   ├── src/
│   │   │   ├── db/              # Database connection & migrations
│   │   │   ├── middleware/      # Express middlewares (auth, errors, rate limiting)
│   │   │   ├── routes/          # API route definitions
│   │   │   ├── services/        # Core business logic
│   │   │   └── app.js / index.js# App entry points
│   │   ├── scripts/             # Migration and seeding scripts
│   │   └── package.json
│   │
│   └── frontend/                # React / Vite Application
│       ├── src/
│       │   ├── components/      # Reusable UI components
│       │   ├── context/         # React Contexts (e.g., AuthContext)
│       │   ├── hooks/           # Custom React hooks (API data fetching)
│       │   ├── pages/           # Page level components (Dashboard, Trial Details, Profile)
│       │   ├── services/        # API client configuration
│       │   ├── App.jsx          # Root component
│       │   └── main.jsx         # React DOM rendering entry
│       ├── vite.config.js       # Vite bundler configuration
│       └── package.json
│
├── package.json                 # Root package.json (Monorepo config)
├── docker-compose.yml           # Docker configuration for local DB setup
└── README.md                    # Project documentation (this file)
```

## ⚙️ Setup and Installation

### Prerequisites
- **Node.js** (v18+ recommended)
- **PostgreSQL** (Ensure a local instance is running, or use the provided docker-compose)

### 1. Clone & Install
```bash
# Clone the repository
git clone <your-repo-url>
cd "Cancer Medical Matching system"

# Install dependencies for all workspaces
npm install
```

### 2. Environment Variables
Create `.env` files in both the `packages/backend` and `packages/frontend` (if required) based on `.env.example` templates. 

For the backend, you'll need at least:
```env
PORT=5000
DATABASE_URL=postgres://username:password@localhost:5432/your_db_name
NODE_ENV=development
```

### 3. Database Setup
Ensure your PostgreSQL instance is running. Then, run the migrations and seed the database with initial data:
```bash
# Run database migrations
npm run db:migrate

# Seed the database (optional)
npm run db:seed
```

### 4. Running the Application
You can start both the frontend and backend concurrently from the root directory:
```bash
# Start both dev servers
npm run dev
```
- **Frontend** will typically run on: `http://localhost:5173`
- **Backend API** will typically run on: `http://localhost:5000`

## 👨‍💻 Developer Notes
- **API Proxying:** In development, the Vite server is configured to proxy API requests (e.g., `/api/v1/*`) to the backend server to avoid CORS issues and simplify the development workflow.
- **Error Handling:** The backend has a global error handling middleware setup, ensuring consistent API responses even when unexpected errors occur.
- **Analytics & Dashboards:** The platform emphasizes visualizing complex medical trial data to make it accessible to non-technical users, utilizing Recharts for data distribution and Leaflet for geographical trial mapping.

---
*Built to improve access to cancer care and clinical research in Kenya.*
