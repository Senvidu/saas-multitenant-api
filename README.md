# SaaS Mongo Complete
A production-ready **multi-tenant SaaS backend** built with **Node.js + Express + MongoDB (Mongoose)** and **Socket.IO**.  
It includes **JWT auth (access + refresh)**, **strict tenant isolation**, **role-based access control**, **plan limits**, **input validation**, **analytics reports**, **cron-based alerts**, and **real‑time notifications**.  
Postman collection & browser-based notification testers are included.

---

## ✨ Features
- **Multi‑tenant** data model with hard isolation checks
- **Roles**: SuperAdmin, CompanyAdmin, ProjectManager, Employee, Client
- **Auth**: JWT access/refresh, password hashing (bcrypt)
- **Validation**: `express-validator` on every write route
- **Plan limits**: Basic / Pro / Enterprise (maxUsers, maxProjects)
- **Projects & Tasks**: status/priority/dueDate/attachments (URL)
- **Employee rule**: employees can only update status of tasks assigned to them
- **Time Logs**: per task + `/me` view
- **Clients & Invoices**: client portal endpoint + pay action (mock)
- **Subscriptions**: create/update/get/charge with **cron** alert (`subscriptionExpiring`)
- **Reports**: company analytics & platform analytics (SuperAdmin only)
- **Activity feed**: key actions stored in `Activity` collection
- **Realtime**: Socket.IO rooms (`company:{companyId}`, `user:{userId}`) + testers
- **Seed script**: demo data & users for instant testing

---

## 🧱 Stack
- Node.js (ESM), Express
- MongoDB (Mongoose)
- JSON Web Tokens (`jsonwebtoken`)
- Socket.IO
- `express-validator`, `bcryptjs`, `node-cron`
- Dev: `nodemon`

> Recommended: Node **>= 18.17** (works on 20/22/24), MongoDB **>= 6.0**

---

## 📂 Folder structure
```
src/
  config/         env & Mongo connect
  constants/      roles, plans
  middleware/     auth, roles, validation, planLimits, tenant, errors
  models/         User, Company, Client, Project, Task, TimeLog, Invoice, Subscription, Activity
  routes/         auth, companies, projects, tasks, time-logs, invoices, subscriptions, reports, activity, health
  utils/          invoice number, activity logger
  cron/           subscription renewal alerts
tools/            socketio-notify-tester.html, activity-notify-dashboard.html
postman/          SaaS_Postman_Collection.json, SaaS_Local.postman_environment.json
scripts/          seed.js
```

---

## ⚙️ Setup
```bash
# 1) Install deps
npm install

# 2) Configure environment
cp .env.example .env
# edit as needed
# MONGO_URI=mongodb://127.0.0.1:27017/saas_dev

# 3) Start MongoDB
# Option A (Docker):
# docker run --name mongo -p 27017:27017 -v mongo_data:/data/db -d mongo:7
# Option B (local service):
# macOS (brew): brew services start mongodb-community
# Ubuntu: sudo systemctl start mongod
# Windows: start the "MongoDB Server" service

# 4) Run the API
npm run dev   # or: npm start
# Health check:
# curl http://localhost:4000/api/health
```

### Seed demo data (optional)
```bash
npm run seed
```
Creates:
- **SuperAdmin**: `owner@platform.com / Passw0rd!`
- **Company (approved)** “Acme Ltd” + **CompanyAdmin**: `admin@acme.com / Passw0rd!`
- **PM** `pm@acme.com / Passw0rd!`, **Employee** `dev@acme.com / Passw0rd!`
- **Client user** `client.user@acme.com / Passw0rd!` (and Client entity)
- One project, one assigned task, one pending invoice, one active subscription (renews in 7 days)

---

## 🔐 Environment variables
| Key | Default | Notes |
|---|---|---|
| `PORT` | `4000` | API port |
| `JWT_SECRET` | `change_me_dev_secret` | Sign access/refresh tokens |
| `ACCESS_TOKEN_EXPIRES` | `15m` | Access token lifetime |
| `REFRESH_TOKEN_EXPIRES` | `7d` | Refresh token lifetime |
| `CORS_ORIGIN` | `*` | Allowed origin (Socket.IO uses same) |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/saas_dev` | Set Atlas SRV here if needed |

---

## 👤 Roles & permissions (high level)
| Area | SuperAdmin | CompanyAdmin | ProjectManager | Employee | Client |
|---|---|---|---|---|---|
| Approve company | ✅ | ❌ | ❌ | ❌ | ❌ |
| Invite users | ❌ | ✅ | ✅ | ❌ | ❌ |
| Create project/task | ❌ | ✅ | ✅ | ❌ | ❌ |
| Update task status | ❌ | ✅ | ✅ | ✅ (only own) | ❌ |
| Time logs | ❌ | ✅ | ✅ | ✅ (own) | ❌ |
| Invoices (company) | ❌ | ✅ | ✅ | ❌ | ❌ |
| Invoices (client portal) | ❌ | ❌ | ❌ | ❌ | ✅ |
| Subscriptions | ✅/Admin | ✅ | ❌ | ❌ | ❌ |
| Platform report | ✅ | ❌ | ❌ | ❌ | ❌ |
| Company report | ✅ | ✅ | ✅ | ❌ | ❌ |

**Tenancy guards** (`ensureCompanyAccess`, `ensureProjectAccess`, `ensureTaskAccess`) block cross-tenant access for non‑SuperAdmin users.

**Plan limits** (`enforceUserLimit`, `enforceProjectLimit`) gate creation based on `PLANS` caps and return **402** if exceeded.

---

## 🧭 API summary
Base: `http://localhost:4000/api`

### Auth
- `POST /auth/register-superadmin`
- `POST /auth/login` → `{ accessToken, refreshToken, user }`
- `POST /auth/refresh`
- `GET  /auth/me`

### Companies & Users
- `POST /companies` (signup; creates Company + CompanyAdmin)
- `POST /companies/:companyId/approve` (SuperAdmin)
- `POST /companies/:companyId/users/invite` (Admin/PM) → roles: `ProjectManager | Employee | Client`
- `PATCH /companies/:companyId/users/:userId/role` (Admin/SuperAdmin)
- `GET /companies/:companyId/users`
- `GET /companies/:companyId/clients`

### Projects & Tasks
- `POST /projects` (Admin/PM; plan-limited)
- `GET /projects?companyId=...`
- `GET /projects/:projectId`
- `POST /tasks` (Admin/PM; supports `assignedTo`, `dueDate`, `priority`)
- `GET /tasks?projectId=...`
- `PATCH /tasks/:taskId/status` (Employee: only own tasks)
- `POST /tasks/:taskId/attachments` (URL string)

### Time Logs
- `POST /time-logs` (Admin/PM/Employee)
- `GET /time-logs/me?projectId=...`

### Invoices
- `POST /invoices` (Admin/PM)
- `GET /invoices?companyId=...`
- `POST /invoices/:invoiceId/pay` (Admin)
- `GET /invoices/client/:clientId` (**Client** role required)

### Subscriptions
- `POST /subscriptions` (Admin/SuperAdmin)
- `GET /subscriptions/:subscriptionId`
- `POST /subscriptions/:subscriptionId/charge` (mock)

### Reports
- `GET /reports/company/:companyId`
- `GET /reports/platform` (SuperAdmin)

### Activity / Health
- `GET /activity?companyId=...`
- `GET /health`

---

## 🔔 Realtime (Socket.IO)
- **Rooms**:
  - `company:{companyId}` – broadcast per tenant
  - `user:{userId}` – direct messages
- **Server → client events**:
  - `taskAssigned` (when creating a task with `assignedTo`)
  - `invoiceIssued` (when new invoice created)
  - `subscriptionExpiring` (cron hourly if renewAt ≤ 7 days)
  - `notification` (custom)

### Testers
Open in a browser (no build needed):
- `tools/socketio-notify-tester.html` – quick connect & emit
- `tools/activity-notify-dashboard.html` – connect + poll `/api/activity`

**Typical connect params**:
- Socket URL: `http://localhost:4000`
- (Optional) Access Token: copy from `/auth/login`
- Company ID / User ID: from your tenant/users

---

## 🚀 Postman
Files: `postman/SaaS_Postman_Collection.json`, `postman/SaaS_Local.postman_environment.json`

1. **Import** both files.
2. Select environment **SaaS Local** and set:
   - `baseUrl = http://localhost:4000/api`
3. Run the flow:
   1) Auth → Register SuperAdmin → Login (SuperAdmin)  
   2) Companies → Create Company → Approve Company  
   3) **Login as CompanyAdmin** → Invite PM/Employee/Client  
   4) Projects/Tasks/Time Logs/Invoices/Subscriptions/Reports

> Requests auto‑store tokens and common IDs into the environment via test scripts.

---

## 🧪 Quick cURL cheatsheet
```bash
# login (CompanyAdmin from seed)
curl -sX POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@acme.com","password":"Passw0rd!"}'

# create a project
curl -sX POST http://localhost:4000/api/projects \
  -H "Authorization: Bearer <ACCESS_TOKEN>" -H 'Content-Type: application/json' \
  -d '{"companyId":"<COMPANY_ID>","name":"Website Revamp"}'
```

---

## ❗ Troubleshooting
- **`nodemon app crashed` on start** → MongoDB not reachable. Start Mongo or fix `MONGO_URI`; run `node server.js` once to see the exact error.
- **403 Forbidden when inviting users** → you’re logged in as **SuperAdmin**. Use **CompanyAdmin**/**PM** token for `/companies/:id/users/invite`.
- **Client invoices return 403** → must be logged in as a **Client** to call `/invoices/client/:clientId`.
- **CORS/Socket issues** → update `CORS_ORIGIN` in `.env` (default `*`).

---

## 📜 License
MIT (do whatever, attribution appreciated).

---

## ✅ Roadmap (optional extensions)
- Invite token flow & self‑serve registration
- File uploads (S3 or local) for task attachments
- Refresh‑token rotation with DB store/blacklist
- Pagination & search filters on list endpoints
