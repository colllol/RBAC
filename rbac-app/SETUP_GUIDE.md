# RBAC System - Complete Setup Guide

## Overview
This is a complete Role-Based Access Control (RBAC) web application built with:
- **Frontend**: React 19 + Vite + Bootstrap 5
- **Backend**: Node.js + Express.js + MySQL
- **Authentication**: JWT with bcrypt password hashing

## Quick Start (Windows)

### One-Click Start
```batch
cd "d:\Downloads\test RBAC\rbac-app"
start.bat
```

The startup script will:
1. Install dependencies (if needed)
2. Set up the database with demo users
3. Start the backend server (port 3003)
4. Start the frontend dev server (port 5173)

Then open **http://localhost:5173** in your browser.

## Manual Setup

### 1. Prerequisites
- Node.js 16+ installed
- MySQL server running
- Database `rbac_db` created

### 2. Database Setup
```bash
cd backend
node scripts/setup-db.js
```

This will:
- Create roles (Admin, Manager, User)
- Create 17 permissions
- Assign permissions to roles
- Create demo users with hashed passwords
- Assign roles to users

### 3. Start Backend
```bash
cd backend
npm install
node server.js
```
Backend runs on: **http://localhost:3003**

### 4. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: **http://localhost:5173**

## Login Credentials

| Username | Password   | Role    | Access Level |
|----------|------------|---------|--------------|
| admin    | admin123   | Admin   | Full system access (all 17 permissions) |
| manager  | manager123 | Manager | Can manage users, view roles (7 permissions) |
| user     | user123    | User    | Basic access (2 permissions) |

## Features by Role

### Admin Role
- All permissions (full system access)
- VIEW_DASHBOARD, CREATE_USER, EDIT_USER, DELETE_USER, VIEW_USERS
- CREATE_ROLE, EDIT_ROLE, DELETE_ROLE, VIEW_ROLES
- CREATE_PERMISSION, EDIT_PERMISSION, DELETE_PERMISSION, VIEW_PERMISSIONS
- CREATE_PRODUCT, EDIT_PRODUCT, DELETE_PRODUCT, VIEW_PRODUCTS

### Manager Role
- VIEW_DASHBOARD
- VIEW_USERS, EDIT_USER
- VIEW_ROLES
- VIEW_PRODUCTS, CREATE_PRODUCT, EDIT_PRODUCT

### User Role
- VIEW_DASHBOARD
- VIEW_PRODUCTS

## Pages

### 1. Login (`/login`)
- Beautiful gradient design
- Password visibility toggle
- Demo accounts display
- Auto-redirect if already logged in

### 2. Dashboard (`/dashboard`)
- Stats cards (users, roles, permissions count)
- Your account information
- Your assigned permissions (color-coded badges)
- Collapsible sidebar navigation

### 3. Users Management (`/users`)
- View all users table
- Create new user with password
- Edit existing users
- Delete users
- Assign roles to users
- Permission-based action buttons

### 4. Roles Management (`/roles`)
- View all roles table
- Create new role
- Edit existing roles
- Delete roles
- Assign permissions to roles
- View permission count per role

### 5. Permissions Management (`/permissions`)
- View all permissions table
- Create new permission
- Edit existing permissions
- Delete permissions
- Color-coded badges by type (VIEW=info, CREATE=success, EDIT=warning, DELETE=danger)

## Project Structure

```
rbac-app/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── roleController.js
│   │   └── permissionController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── roleRoutes.js
│   │   └── permissionRoutes.js
│   ├── scripts/
│   │   ├── setup-db.js         # Database setup script
│   │   └── check-db.js         # Database check utility
│   ├── .env
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── DashboardHome.jsx
│   │   │   ├── Users.jsx
│   │   │   ├── Roles.jsx
│   │   │   └── Permissions.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── database/
│   ├── schema.sql
│   └── seed.sql
├── QUICKSTART.md
└── start.bat                     # One-click startup script
```

## API Endpoints

### Authentication
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | /api/auth/login | Login user | No |
| POST | /api/auth/register | Register new user | No |
| GET | /api/auth/profile | Get current profile | Yes |

### Users
| Method | Endpoint | Permission Required |
|--------|----------|---------------------|
| GET | /api/users | VIEW_USERS |
| GET | /api/users/:id | VIEW_USERS |
| POST | /api/users | CREATE_USER |
| PUT | /api/users/:id | EDIT_USER |
| DELETE | /api/users/:id | DELETE_USER |
| POST | /api/users/:id/roles | EDIT_USER |

### Roles
| Method | Endpoint | Permission Required |
|--------|----------|---------------------|
| GET | /api/roles | VIEW_ROLES |
| GET | /api/roles/:id | VIEW_ROLES |
| POST | /api/roles | CREATE_ROLE |
| PUT | /api/roles/:id | EDIT_ROLE |
| DELETE | /api/roles/:id | DELETE_ROLE |
| POST | /api/roles/:id/permissions | EDIT_ROLE |

### Permissions
| Method | Endpoint | Permission Required |
|--------|----------|---------------------|
| GET | /api/permissions | VIEW_PERMISSIONS |
| GET | /api/permissions/:id | VIEW_PERMISSIONS |
| POST | /api/permissions | CREATE_PERMISSION |
| PUT | /api/permissions/:id | EDIT_PERMISSION |
| DELETE | /api/permissions/:id | DELETE_PERMISSION |

## Development Scripts

### Frontend
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

### Backend
```bash
npm start        # Start server
npm run dev      # Start with nodemon (auto-reload)
```

## Troubleshooting

### 403 Forbidden Errors
- Ensure you're logged in with proper credentials
- Check if user has required permissions
- Verify database was set up correctly with `setup-db.js`

### Login Fails
- Ensure backend is running on port 3003
- Check database connection in `backend/.env`
- Run `node scripts/setup-db.js` to reset users

### Frontend Won't Start
- Run `npm install` in frontend folder
- Check if port 5173 is available
- Clear npm cache: `npm cache clean --force`

### Database Connection Error
- Verify MySQL is running
- Check credentials in `backend/.env`
- Ensure `rbac_db` database exists

### Foreign Key Errors
- Run `node scripts/setup-db.js` to properly reset database
- This uses TRUNCATE to reset auto-increment values

## Building for Production

### Frontend
```bash
cd frontend
npm run build
```
Output in `frontend/dist/`

### Backend
```bash
cd backend
npm install --production
```

### Deploy
1. Build frontend
2. Copy `dist/` contents to backend `public/` folder OR serve separately
3. Set `NODE_ENV=production` in backend
4. Update JWT_SECRET in `.env`

## Security Notes

1. **Change JWT_SECRET** in production
2. **Use HTTPS** in production
3. **Enable CORS** only for trusted origins
4. **Use environment variables** for all sensitive data
5. **Rate limit** login attempts in production

## Browser Support

- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## License

MIT License
