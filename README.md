# PeopleDesk — Employee Management System

A full stack MERN employee management system with admin and employee roles.

## Requirements

- Node.js 18+ and MongoDB (local or hosted)
- Two terminals for the API and Vite frontend

## Start the backend

```sh
cd backend
npm install
cp .env.example .env
# Set MONGODB_URI and replace JWT_SECRET in .env
npm run create-admin -- "Your Name" admin@example.com "change-this-password"
npm run dev
```

On Windows PowerShell, copy the environment template with `Copy-Item .env.example .env`.

## Start the frontend

```sh
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open the Vite URL (usually `http://localhost:5173`) and sign in with the administrator account. Admins can create employee accounts from Employees. Employees sign in using the email and temporary password set during account creation, then update their profile/password.

## API overview

All routes are under `/api`. Login returns a JWT, sent by the frontend as a Bearer token. Admin-only mutations are protected by role middleware. The first admin is provisioned with the one-time `create-admin` CLI command; public registration is intentionally not exposed.

- `POST /auth/login`, `GET /auth/me`, `PATCH /auth/profile`
- `/employees`, `/departments`, `/attendance`, `/leaves`
- `GET /health`
