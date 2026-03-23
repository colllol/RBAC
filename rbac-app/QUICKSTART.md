# Quick Start Guide - RBAC System

## Prerequisites

- Node.js 16+ installed
- MySQL server running
- Database `rbac_db` created with schema and seed data

## Starting the Application

### Option 1: Manual Start (Two Terminals)

#### Terminal 1 - Backend Server
```bash
cd backend
npm install
node server.js
```
Backend will run on: `http://localhost:3003`

#### Terminal 2 - Frontend Development Server
```bash
cd frontend
npm install
npm run dev
```
Frontend will run on: `http://localhost:5173`

### Option 2: Using Start Script

Create a `start.bat` file in the root directory:

```batch
@echo off
echo Starting RBAC Application...
echo.

REM Start Backend
start "RBAC Backend" cmd /k "cd backend && node server.js"
timeout /t 3 /nobreak >nul

REM Start Frontend
start "RBAC Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo Application started!
echo Backend: http://localhost:3003
echo Frontend: http://localhost:5173
echo.
pause
```

Then simply run `start.bat` to start both servers.

## Default Login Credentials

| Username | Password   | Role    | Access Level |
|----------|------------|---------|--------------|
| admin    | admin123   | Admin   | Full system access |
| manager  | manager123 | Manager | Can manage users |
| user     | user123    | User    | Basic access |

## Features

### Dashboard
- Overview statistics (users, roles, permissions)
- Your account information
- Your assigned permissions

### User Management
- View all users
- Create new users
- Edit existing users
- Delete users
- Assign roles to users

### Role Management
- View all roles
- Create new roles
- Edit existing roles
- Delete roles
- Assign permissions to roles

### Permission Management
- View all permissions
- Create new permissions
- Edit existing permissions
- Delete permissions

## Troubleshooting

### Backend won't start
1. Check if MySQL is running
2. Verify database credentials in `backend/.env`
3. Ensure `rbac_db` database exists

### Frontend won't start
1. Run `npm install` in the frontend folder
2. Check if port 5173 is available
3. Clear npm cache: `npm cache clean --force`

### Can't login
1. Ensure backend is running on port 3003
2. Check database connection
3. Verify users exist in the database with correct password hashes

### API errors
1. Check backend console for errors
2. Verify database tables exist
3. Check CORS settings in backend

## Building for Production

```bash
cd frontend
npm run build
```

The production build will be in the `frontend/dist` folder.

## Tech Stack

**Frontend:**
- React 19
- Vite
- React Router DOM
- Bootstrap 5
- Axios

**Backend:**
- Node.js
- Express.js
- MySQL
- JWT Authentication
- bcrypt

## Project Structure

```
rbac-app/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── .env
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── vite.config.js
└── database/
    ├── schema.sql
    └── seed.sql
```
