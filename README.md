# 🏥 TYBT — CareTrack Clinic Medical Records Management System

A production-grade, full-stack **Medical Records Management System (MRMS)** for
CareTrack Clinic. It replaces paper-based records with a secure, role-based web
application.

- **Backend:** Node.js + Express REST API, MySQL, JWT auth, bcrypt, RBAC
- **Frontend:** React 18 + Vite SPA, React Router v6, Context API, Axios,
  React Hook Form + Zod, Tailwind CSS

> **Architecture rule of thumb:** `routes → controllers → models` on the backend,
> and `service → custom hook → component` on the frontend. SQL never leaks into
> route files; API calls never live inside JSX.

---

## 📁 Repository layout

```
.
├── database/
│   ├── schema.sql          # 4 tables + FK constraints + indexes
│   └── seed.sql            # 3 users, 3 doctors, 10 patients, 15 illnesses
├── backend/                # Express REST API
│   ├── config/             # MySQL connection pool
│   ├── middleware/         # auth (JWT) + role (RBAC) middleware
│   ├── models/             # parameterized SQL data access
│   ├── controllers/        # request handling + validation
│   ├── routes/             # endpoint definitions + RBAC wiring
│   ├── utils/              # jwt, error handling, validators
│   ├── scripts/seed.js     # programmatic seeder (bcrypt at runtime)
│   └── server.js           # app entry point
├── frontend/               # React + Vite SPA
│   └── src/
│       ├── context/        # AuthContext
│       ├── hooks/          # useAuth, useDoctors, usePatients, useIllnesses…
│       ├── services/       # Axios instance + per-resource API calls
│       ├── components/      # ui/, layout/, doctors/, patients/, illnesses/
│       ├── pages/          # Login, Dashboard, Doctors, Patients, Profile, Illnesses
│       └── routes/         # ProtectedRoute, RoleRoute
└── docs/
    ├── TEST_PLAN.md        # test cases per feature + expected codes
    └── api.http            # ready-to-run REST Client requests
```

---

## ✅ Prerequisites

- **Node.js 18+** (tested on Node 22)
- **MySQL 8.0+** running locally (or reachable via env vars)

---

## 🚀 Getting started

### 1. Database

Create the schema and load the seed data:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

> `schema.sql` creates a database named **`tybt`**. Adjust if you use a different
> name (and update `DB_NAME` in the backend `.env`).

### 2. Backend

```bash
cd backend
cp .env.example .env          # then edit DB_* and JWT_SECRET
npm install
npm run start                 # or: npm run dev  (nodemon)
```

Generate a strong JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

The API boots on **http://localhost:3000/api/v1** and verifies the DB
connection on startup. A health check is available at `GET /health`.

> Prefer runtime-hashed seed data? After `schema.sql`, run `npm run seed`
> instead of `seed.sql` — it truncates the tables and re-inserts everything,
> hashing the passwords with the installed bcrypt version.

### 3. Frontend

```bash
cd frontend
cp .env.example .env          # VITE_API_URL=http://localhost:3000/api/v1
npm install
npm run dev
```

The SPA serves on **http://localhost:5173** and proxies API calls to the
backend via `VITE_API_URL`.

---

## 🔐 Demo accounts

| Username       | Password        | Role          |
| -------------- | --------------- | ------------- |
| `admin`        | `admin1234`     | admin         |
| `clinician`    | `clinician1234` | clinician     |
| `receptionist` | `reception1234` | receptionist  |

Passwords are stored as **bcrypt** hashes (cost factor 12).

---

## 🧭 REST API

Base URL: `/api/v1` — all routes except `POST /auth/login` require
`Authorization: Bearer <token>`.

### Auth

| Method | Endpoint      | Access | Description                  |
| ------ | ------------- | ------ | ---------------------------- |
| POST   | `/auth/login` | Public | Returns `{ token, user }`    |
| GET    | `/auth/me`    | 🔒     | Current user from the token  |

`POST /auth/login` is rate-limited to **5 attempts / minute / IP**.

### Doctors

| Method | Endpoint       | Access | Notes                          |
| ------ | -------------- | ------ | ------------------------------ |
| GET    | `/doctors`     | All    | `?search=&dept=`               |
| GET    | `/doctors/:id` | All    |                                |
| POST   | `/doctors`     | Admin  |                                |
| PUT    | `/doctors/:id` | Admin  |                                |
| DELETE | `/doctors/:id` | Admin  | 409 if patients still assigned |

### Patients

| Method | Endpoint                | Access                | Notes                              |
| ------ | ----------------------- | --------------------- | ---------------------------------- |
| GET    | `/patients`             | All                   | `?search=&doctor_id=`              |
| GET    | `/patients/:id`         | All                   |                                    |
| GET    | `/patients/:id/profile` | All                   | patient + doctor + illness history |
| POST   | `/patients`             | Admin + Receptionist  |                                    |
| PUT    | `/patients/:id`         | Admin + Clinician     |                                    |
| DELETE | `/patients/:id`         | Admin                 | cascades to illnesses              |

### Illnesses

| Method | Endpoint         | Access            | Notes                          |
| ------ | ---------------- | ----------------- | ------------------------------ |
| GET    | `/illnesses`     | Admin + Clinician | `?patient_id=&severity=&search=` |
| GET    | `/illnesses/:id` | Admin + Clinician |                                |
| POST   | `/illnesses`     | Admin + Clinician |                                |
| PUT    | `/illnesses/:id` | Admin + Clinician |                                |
| DELETE | `/illnesses/:id` | Admin             |                                |

### Response shape

```jsonc
// success
{ "success": true, "message": "…", "data": { /* … */ } }
// error
{ "success": false, "message": "Human-readable reason" }
```

### HTTP status codes

| Code | Meaning      | When                          |
| ---- | ------------ | ----------------------------- |
| 200  | OK           | GET / PUT                     |
| 201  | Created      | POST                          |
| 204  | No Content   | DELETE                        |
| 400  | Bad Request  | validation failure            |
| 401  | Unauthorized | missing / invalid / expired   |
| 403  | Forbidden    | wrong role                    |
| 404  | Not Found    | unknown id                    |
| 409  | Conflict     | duplicate / FK still in use   |
| 500  | Server Error | unexpected failure            |

---

## 🛡️ Role-Based Access Control matrix

| Route             | Admin | Clinician | Receptionist |
| ----------------- | :---: | :-------: | :----------: |
| GET /doctors      |  ✅   |    ✅     |      ✅      |
| POST /doctors     |  ✅   |    ❌     |      ❌      |
| PUT /doctors      |  ✅   |    ❌     |      ❌      |
| DELETE /doctors   |  ✅   |    ❌     |      ❌      |
| GET /patients     |  ✅   |    ✅     |      ✅      |
| POST /patients    |  ✅   |    ❌     |      ✅      |
| PUT /patients     |  ✅   |    ✅     |      ❌      |
| DELETE /patients  |  ✅   |    ❌     |      ❌      |
| GET /illnesses    |  ✅   |    ✅     |      ❌      |
| POST /illnesses   |  ✅   |    ✅     |      ❌      |
| PUT /illnesses    |  ✅   |    ✅     |      ❌      |
| DELETE /illnesses |  ✅   |    ❌     |      ❌      |

RBAC is enforced **server-side** (middleware) — the source of truth. The React
UI additionally hides buttons/links the user cannot use, purely for UX.

---

## 🔒 Security notes

- Passwords hashed with **bcrypt** (cost 12); never stored or returned in plain text.
- **JWT** signed with a secret from `.env`; 8-hour expiry; verified on every protected request.
- **Parameterized SQL** everywhere — no string concatenation, no injection.
- **CORS** restricted to the configured frontend origin.
- Login endpoint **rate-limited** (5/min) to slow brute-force attempts.
- Frontend stores only the JWT (in `localStorage`); a global Axios interceptor
  clears it and redirects to `/login` on any 401.

---

## 🧪 Testing

See [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md) for the full test matrix (happy
path, validation 400, auth 401, role 403, not-found 404, conflict 409) and
[`docs/api.http`](docs/api.http) for ready-to-run requests (VS Code REST Client
or IntelliJ HTTP client). The same requests can be imported/recreated in Postman.

---

## 🧱 Tech stack

| Layer        | Technology                                  |
| ------------ | ------------------------------------------- |
| Frontend     | React 18, Vite, React Router v6, Tailwind 3 |
| State        | Context API + hooks                         |
| HTTP         | Axios (interceptors)                        |
| Forms        | React Hook Form + Zod                       |
| Backend      | Node.js, Express                            |
| Database     | MySQL 8 (`mysql2`)                          |
| Auth         | JWT (`jsonwebtoken`) + bcrypt               |
```
