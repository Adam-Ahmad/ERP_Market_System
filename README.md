# ERP Market System

> A modular, full-stack ERP platform for managing sales, inventory, finance, multi-branch operations, users/permissions, and dashboard analytics — from one place.

Built with **Vue.js 3** (frontend) and **Node.js + Express + Sequelize + PostgreSQL** (backend), configured as a **Progressive Web App (PWA)** and ready to deploy on **Railway**.

---

## ✨ Features

| Module                  | Capabilities                                                                           |
| ----------------------- | -------------------------------------------------------------------------------------- |
| **Users & Permissions** | JWT auth, roles, granular RBAC permissions, branch-scoped access, Super Admin override |
| **Sales & Inventory**   | Products, categories, stock tracking, low-stock alerts, sales/POS, invoices            |
| **Finance & Reports**   | Chart of accounts, journal entries, P&L summary, sales dashboard analytics             |
| **Multi-Branch**        | Unlimited branches, branch-scoped data, global vs branch roles                         |
| **Dashboard Analytics** | KPI cards, revenue trends, recent sales, low-stock alerts                              |
| **Fully Customizable**  | Settings key/value store, theme-ready Tailwind UI, modular Vue components              |
| **PWA**                 | Installable on mobile & desktop, offline cache for API responses                       |

---

## 🏗️ Tech Stack

**Frontend**

- Vue.js 3 (Composition API)
- Vite
- Tailwind CSS (responsive, dark-mode ready)
- Pinia (state management)
- Vue Router
- Axios
- Chart.js / vue-chart-3
- Lucide Vue icons
- @vite-pwa/vite-plugin (PWA)

**Backend**

- Node.js + Express.js
- PostgreSQL
- Sequelize ORM + migrations (CLI)
- JWT authentication, bcrypt, express-validator, helmet, cors

**Deployment**

- Railway (Frontend + Backend + PostgreSQL)
- Environment variables via Railway dashboard

---

## 📂 Project Structure

```
erp-market-system/
├── backend/                 # Node.js + Express API
│   ├── .env.example
│   ├── .sequelizerc         # Sequelize CLI paths
│   ├── package.json
│   ├── server.js
│   ├── migrations/          # DB schema migrations
│   ├── seeders/             # Demo data seeder
│   └── src/
│       ├── config/          # Sequelize connection
│       ├── controllers/     # Route controllers
│       ├── middleware/      # auth, rbac, errorHandler
│       ├── models/          # Sequelize models + index
│       └── routes/          # REST API routes
├── frontend/                # Vue.js 3 PWA
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.js       # Vite + PWA plugin
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── main.js
│       ├── App.vue
│       ├── index.css        # Tailwind
│       ├── api/             # Axios instances + module APIs
│       ├── router/          # Routes + auth guards
│       ├── stores/          # Pinia auth store
│       ├── components/      # Layout, DataTable, KpiCard
│       └── views/           # Login, Dashboard, modules
├── docker-compose.yml       # Local Postgres (optional)
└── README.md
```

---

## 🚀 Quick Start (Local)

### Prerequisites

- Node.js ≥ 18
- Docker Desktop (recommended for local PostgreSQL) or PostgreSQL ≥ 14
- npm

### 1. Clone & install

```powershell
cd backend
npm ci
cd ..\frontend
npm ci
```

### 2. Environment variables

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Edit `backend\.env` for your local PostgreSQL credentials if they differ from the examples. The frontend example points to the local API.

### 3. Start PostgreSQL (optional via Docker)

```bash
docker compose up -d   # requires docker-compose.yml at repo root
```

### 4. Run migrations & seed

From `backend/`:

```bash
npm run migrate      # creates all tables
npm run seed         # loads demo data (branches, roles, users, products…)
# or both at once:
npm run setup
```

### 5. Run the apps

```bash
# Terminal 1 — backend (port 5000)
cd backend
npm run dev

# Terminal 2 — frontend (port 5173)
cd frontend
npm run dev
```

Open **http://localhost:5173** and sign in with:

| Email           | Password   | Role           |
| --------------- | ---------- | -------------- |
| admin@erp.com   | admin123   | Super Admin    |
| manager@erp.com | manager123 | Branch Manager |
| clerk@erp.com   | clerk123   | Sales Clerk    |

---

## 🗄️ Migrations (Sequelize)

All schema changes are managed through migration files in `backend/migrations/`.

### Run locally

```bash
cd backend
npx sequelize-cli db:migrate          # run pending migrations
npx sequelize-cli db:seed:all         # seed demo data
npx sequelize-cli db:migrate:undo:all # revert all (careful!)
```

### Create a new migration

```bash
cd backend
npx sequelize-cli migration:generate --name add_field_to_products
```

### Production (Railway)

Configure the backend service's **Pre-deploy Command** to `npm run migrate` so migrations run before each deployment. Do not run demo seeders against a production database.

---

## 🚂 Railway Deployment

Railway hosts the Frontend, Backend, and PostgreSQL database in one project.

### 1. Create services

- Create a Railway project and connect this repository.
- Add a Railway **PostgreSQL** service.
- Create two app services from this repository. Set the **Root Directory** to `/backend` for the API service and `/frontend` for the web service. Each directory includes a Dockerfile and Railway configuration.
- Generate a public domain for both app services. The frontend container serves the built Vue app with Nginx and supports client-side route fallback.

### 2. Backend service variables

```
NODE_ENV=production
DATABASE_URL=${{Postgres.DATABASE_URL}}
JWT_SECRET=<generate a unique, long random secret>
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://<your-frontend-domain>
```

Railway's linked `DATABASE_URL` is used by both the API and Sequelize CLI. `DB_SSL` defaults to off for Railway's private database connection; set `DB_SSL=true` only when your database provider requires TLS. Railway supplies `PORT`.

### 3. Frontend service variables

```
VITE_API_BASE_URL=https://<your-backend-domain>/api
```

This variable is consumed during the frontend Docker build. Set it before building/deploying the frontend service, and redeploy after changing it.

### 4. Production database migrations

- In the backend service's Railway **Settings → Deploy** configuration, set **Pre-deploy Command** to `npm run migrate`. This executes pending Sequelize migrations before a new API version is deployed.
- For a manual run, open the backend service shell/console and execute:

```sh
npm run migrate
```

- Migrations are designed to be repeatable through Sequelize's migration tracking table. Use `npm run seed` only on a dedicated demo/test database; the included seed data contains public demo account credentials.

### 5. Verify deployment

- The API health check is `https://<your-backend-domain>/health`; it returns HTTP 503 until the database is reachable.
- The frontend health check is `https://<your-frontend-domain>/health`.
- Set `FRONTEND_URL` to the exact public frontend origin for CORS.

---

## 📱 PWA (Progressive Web App)

The frontend is configured with `@vite-pwa/vite-plugin`:

- Installable on iOS, Android, and desktop
- A web app manifest, branded icons, and installable standalone display mode
- The app shell is precached; authenticated API responses are not cached by the service worker

Build for production:

```sh
cd frontend
npm run build
npm run preview
```

The SVG app icons are in `frontend/public/pwa/`. Replace them with your own brand assets as needed.

---

## 🔐 Users & Permissions (RBAC)

Permissions are defined as `resource.action` pairs (e.g., `products.manage`, `sales.view`).

- **Super Admin** bypasses all permission checks.
- Other roles are granted specific permissions via `RolePermissions`.
- Users can be scoped to a single branch or global (`branch_id = null`).
- Frontend route guards (`router.beforeEach`) enforce `meta.permission` on each page.

Default seed permissions include: `manage_users`, `view_users`, `manage_roles`, `manage_branches`, `manage_products`, `view_products`, `manage_inventory`, `manage_sales`, `view_sales`, `manage_customers`, `manage_invoices`, `manage_finance`, `view_finance`, `view_reports`, `manage_settings`, and more.

---

## 📡 API Endpoints (Backend, `/api`)

```
POST   /auth/login          Sign in
GET    /auth/me             Current user
POST   /auth/register       Create user (Super Admin)

GET/POST   /users           Users CRUD
GET/PUT/DELETE /users/:id

GET/POST   /roles           Roles CRUD
GET/PUT/DELETE /roles/:id

GET            /permissions  List all permissions

GET/POST   /branches        Branches CRUD
GET/PUT/DELETE /branches/:id

GET/POST   /categories      Categories CRUD
GET/PUT/DELETE /categories/:id

GET/POST   /products        Products CRUD
GET/PUT/DELETE /products/:id

GET/POST   /customers       Customers CRUD
GET/PUT/DELETE /customers/:id

GET/POST   /suppliers       Suppliers CRUD
GET/PUT/DELETE /suppliers/:id

GET/POST   /sales           Sales list / create sale
GET          /sales/:id

GET            /sale-items   Sale items

GET/POST   /invoices        Invoices CRUD
GET/PUT/DELETE /invoices/:id

GET/POST   /accounts        Chart of accounts CRUD
GET/PUT/DELETE /accounts/:id

GET/POST   /journal-entries Journal entries CRUD
GET          /journal-entries/:id

GET            /reports/dashboard   KPI + charts
GET            /reports/sales       Sales summary
GET            /reports/finance     P&L summary

GET/POST   /settings        Settings CRUD
GET/PUT/DELETE /settings/:id
```

---

## 🎨 Customization

- **Theme:** Edit `frontend/tailwind.config.js` colors (`brand`, `slate`).
- **Layout:** `frontend/src/components/layout/Sidebar.vue` & `Header.vue`.
- **Modules:** Add a new API route in `backend/src/routes/`, a controller, model, migration, then a Vue view under `frontend/src/views/`.
- **Settings:** Use the Settings screen (key/value store) for per-branch or global toggles without code changes.

---

## 🧪 Testing the Flow

1. Log in as `admin@erp.com / admin123`.
2. Go to **Branches** → confirm HQ exists.
3. Go to **Products** → review sample stock.
4. Go to **Sales** → create a new sale (watch stock decrement).
5. Go to **Finance** → post a journal entry, view P&L.
6. Go to **Reports** → view dashboard analytics.
7. Install as PWA via browser "Install App" button.

---

## 📄 License

MIT. Built as a modular ERP starter — customize and scale as needed.
