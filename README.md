# Appointment Booking System (Full-Stack)

A production-ready full-stack appointment scheduling platform pairing a **React 19 + Vite** dashboard with a JWT-authenticated **Node.js + Express 5 + Sequelize ORM + MySQL** REST API.

---

## Key Features
- **JWT Authentication & Security:** User registration, login, salted `scrypt` password hashing, and RFC 7519 HS256 JWT Bearer middleware (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`).
- **Full Appointment Lifecycle:** Create, edit, search, filter by status (`scheduled`, `completed`, `cancelled`), transition statuses (`PATCH /api/appointments/:id/status`), and delete appointments with owner-scoped access control.
- **Relational MySQL Schema:** Sequelize `Users` ↔ `Appointments` association tracking client contact info, service type, date, time slot, status, and notes.
- **Search, Pagination & Metrics:** Server-side search (`?search=`), status filtering (`?status=`), pagination (`?page=&limit=`), and live dashboard summary counters.
- **OpenAPI 3.0 Docs & Cloud-Ready Config:** Built-in `/api/docs` JSON specification, environment-driven configuration (`.env.example`), centralized `AppError` handling, and `render.yaml` deployment blueprint.

---

## Tech Stack
- **Frontend:** React 19, Vite, JavaScript (ES Modules), Responsive CSS
- **Backend:** Node.js, Express 5, CORS, Sequelize ORM, HS256 JWT + `crypto.scrypt`
- **Database:** MySQL (`mysql2`)

---

## Architecture

```text
├── backend/
│   ├── app.js                           # Express app factory (routes, CORS, OpenAPI, errors)
│   ├── index.js                         # Server bootstrap & graceful shutdown
│   ├── config/env.js                    # Native .env loader & typed configuration
│   ├── controllers/
│   │   ├── authController.js            # Register, login & /me profile handlers
│   │   └── appointmentController.js     # Scoped CRUD, search, status & pagination
│   ├── docs/openapi.js                  # OpenAPI 3.0 JSON spec (/api/docs)
│   ├── middlewares/
│   │   ├── authMiddleware.js            # Bearer JWT authentication guard
│   │   └── errorHandler.js              # Global Sequelize & AppError handler
│   ├── models/
│   │   ├── index.js                     # User <-> Appointment associations
│   │   ├── User.js
│   │   └── Appointment.js
│   ├── routes/
│   │   ├── authRoute.js
│   │   └── appointmentRoute.js
│   └── utils/
│       ├── AppError.js
│       ├── auth.js                      # scrypt password hashing & HS256 JWT helpers
│       └── dbConnection.js              # Env-driven Sequelize + MySQL pool
├── frontend/
│   ├── .env.example                     # VITE_API_URL for production deployments
│   └── src/
│       ├── App.jsx                      # Auth-gated dashboard, metrics, filters & CRUD
│       ├── lib/api.js                   # Authenticated fetch client
│       └── components/
│           ├── AuthPanel.jsx            # Sign In / Create Account flow
│           ├── InputField.jsx
│           └── SubmissionList.jsx       # Appointment cards, status actions & pagination
├── .env.example
└── render.yaml                          # Render.com deployment blueprint
```

---

## REST API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Service metadata & links |
| `GET` | `/health` | Public | Database connectivity health check |
| `GET` | `/api/docs` | Public | OpenAPI 3.0 JSON specification |
| `POST` | `/api/auth/register` | Public | Register a new user & return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Return current authenticated user |
| `GET` | `/api/appointments` | Bearer JWT | List appointments (`?search=&status=&page=&limit=`) + summary |
| `POST` | `/api/appointments` | Bearer JWT | Schedule a new appointment |
| `PUT` | `/api/appointments/:id` | Bearer JWT | Update an appointment |
| `PATCH` | `/api/appointments/:id/status` | Bearer JWT | Update status (`scheduled`, `completed`, `cancelled`) |
| `DELETE` | `/api/appointments/:id` | Bearer JWT | Delete an appointment |

---

## Running Locally

### 1. Configure & Start the Backend
```bash
cp .env.example .env
# Edit .env with your MySQL credentials & JWT_SECRET
npm install
npm start
```
Backend runs at `http://localhost:3000` (OpenAPI spec at `http://localhost:3000/api/docs`).

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173` and proxies `/api` requests automatically to `http://localhost:3000`.
