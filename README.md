# Appointment Booking System (Full-Stack)

A full-stack appointment scheduling web application combining a **React 19 + Vite** frontend with a RESTful **Node.js + Express 5 + Sequelize ORM + MySQL** backend following clean MVC architecture.

---

## Tech Stack
- **Frontend:** React 19, Vite, JavaScript (ES Modules), CSS
- **Backend:** Node.js, Express 5, CORS, Sequelize ORM
- **Database:** MySQL (`mysql2`)

---

## Architecture

```text
├── backend/
│   ├── index.js                         # Express server, health check & Sequelize sync
│   ├── controllers/appointmentController.js
│   ├── models/Appointment.js            # Sequelize Appointment schema
│   ├── routes/appointmentRoute.js       # /api/appointments CRUD routes
│   └── utils/dbConnection.js            # MySQL Sequelize connection
└── frontend/
    └── src/
        ├── App.jsx
        └── components/
            ├── InputField.jsx           # Appointment booking/edit form
            └── SubmissionList.jsx       # Live list with edit & delete actions
```

---

## Database Schema (`appointments`)

| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `INT UNSIGNED` | Primary Key, Auto Increment |
| `username` | `VARCHAR(120)` | Not Null |
| `phone` | `VARCHAR(32)` | Not Null |
| `email` | `VARCHAR(255)` | Not Null, Validated Email |
| `createdAt` / `updatedAt` | `DATETIME` | Sequelize Timestamps |

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Service status check |
| `GET` | `/health` | Database connectivity health check |
| `GET` | `/api/appointments` | List all appointments |
| `POST` | `/api/appointments` | Create a new appointment |
| `PUT` | `/api/appointments/:id` | Update an existing appointment |
| `DELETE` | `/api/appointments/:id` | Delete an appointment by ID |

---

## Running Locally

### 1. Start the Backend
```bash
npm install
# Configure your MySQL credentials in backend/utils/dbConnection.js (or via env vars)
npm start
```
Backend runs at `http://localhost:3000`.

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
