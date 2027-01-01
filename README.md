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
