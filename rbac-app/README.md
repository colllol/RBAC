# RBAC (Role-Based Access Control) Web Application

A complete web application implementing Role-Based Access Control (RBAC) using Node.js, Express, MySQL, and Bootstrap.

## Features

- **Authentication**: JWT-based authentication with bcrypt password hashing
- **User Management**: CRUD operations for users
- **Role Management**: CRUD operations for roles
- **Permission Management**: CRUD operations for permissions
- **Role-Permission Mapping**: Assign permissions to roles
- **User-Role Mapping**: Assign roles to users
- **RBAC Middleware**: Protect routes based on permissions
- **Dynamic UI**: Frontend adapts based on user permissions

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Token)
- **Password Hashing**: bcrypt
- **Frontend**: HTML5, CSS3, Bootstrap 5, Vanilla JavaScript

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
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── auth.js
│   │   ├── login.js
│   │   └── dashboard.js
│   ├── index.html
│   └── dashboard.html
├── database/
│   ├── schema.sql
│   └── seed.sql
└── README.md
```

## Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

## Installation

### 1. Clone or Copy the Project

Navigate to the project directory:
```bash
cd rbac-app
```

### 2. Setup Database

1. Start your MySQL server
2. Run the schema SQL file:
```bash
mysql -u root -p < database/schema.sql
```

Or manually execute the contents of `database/schema.sql` in MySQL Workbench or phpMyAdmin.

### 3. Setup Backend

1. Navigate to the backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Update the database credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=rbac_db
```

4. Update the password hashes in the database for demo users:
   
   Run this Node.js script to create proper password hashes:
```javascript
// create-users.js
const bcrypt = require('bcrypt');

async function createUsers() {
    const adminHash = await bcrypt.hash('admin123', 10);
    const managerHash = await bcrypt.hash('manager123', 10);
    const userHash = await bcrypt.hash('user123', 10);
    
    console.log('Admin hash:', adminHash);
    console.log('Manager hash:', managerHash);
    console.log('User hash:', userHash);
}

createUsers();
```

5. Update the users in MySQL:
```sql
USE rbac_db;
UPDATE users SET password = '<admin_hash>' WHERE username = 'admin';
UPDATE users SET password = '<manager_hash>' WHERE username = 'manager';
UPDATE users SET password = '<user_hash>' WHERE username = 'user';
```

### 4. Start the Backend Server

```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

The server will start on `http://localhost:3000`

### 5. Open the Frontend

Open `frontend/index.html` in your web browser, or serve it using a local server:

```bash
# Using Python
cd frontend
python -m http.server 8080

# Or using Node.js http-server
npx http-server frontend -p 8080
```

Then navigate to `http://localhost:8080`

## Default Login Credentials

| Username | Password   | Role    |
|----------|------------|---------|
| admin    | admin123   | Admin   |
| manager  | manager123 | Manager |
| user     | user123    | User    |

## API Endpoints

### Authentication
| Method | Endpoint              | Description           |
|--------|-----------------------|-----------------------|
| POST   | /api/auth/register    | Register new user     |
| POST   | /api/auth/login       | Login user            |
| GET    | /api/auth/profile     | Get current profile   |

### Users
| Method | Endpoint              | Description           | Permission Required |
|--------|-----------------------|-----------------------|---------------------|
| GET    | /api/users            | Get all users         | VIEW_USERS          |
| GET    | /api/users/:id        | Get user by ID        | VIEW_USERS          |
| POST   | /api/users            | Create user           | CREATE_USER         |
| PUT    | /api/users/:id        | Update user           | EDIT_USER           |
| DELETE | /api/users/:id        | Delete user           | DELETE_USER         |
| POST   | /api/users/:id/roles  | Assign roles to user  | EDIT_USER           |

### Roles
| Method | Endpoint                  | Description             | Permission Required |
|--------|---------------------------|-------------------------|---------------------|
| GET    | /api/roles                | Get all roles           | VIEW_ROLES          |
| GET    | /api/roles/:id            | Get role by ID          | VIEW_ROLES          |
| POST   | /api/roles                | Create role             | CREATE_ROLE         |
| PUT    | /api/roles/:id            | Update role             | EDIT_ROLE           |
| DELETE | /api/roles/:id            | Delete role             | DELETE_ROLE         |
| POST   | /api/roles/:id/permissions| Assign permissions      | EDIT_ROLE           |

### Permissions
| Method | Endpoint              | Description             | Permission Required |
|--------|-----------------------|-------------------------|---------------------|
| GET    | /api/permissions      | Get all permissions     | VIEW_PERMISSIONS    |
| GET    | /api/permissions/:id  | Get permission by ID    | VIEW_PERMISSIONS    |
| POST   | /api/permissions      | Create permission       | CREATE_PERMISSION   |
| PUT    | /api/permissions/:id  | Update permission       | EDIT_PERMISSION     |
| DELETE | /api/permissions/:id  | Delete permission       | DELETE_PERMISSION   |

## Default Roles and Permissions

### Admin Role
- All permissions (full system access)

### Manager Role
- VIEW_DASHBOARD
- VIEW_USERS
- EDIT_USER
- VIEW_ROLES
- VIEW_PRODUCTS
- CREATE_PRODUCT
- EDIT_PRODUCT

### User Role
- VIEW_DASHBOARD
- VIEW_PRODUCTS

## Middleware Usage

Protect routes using the RBAC middleware:

```javascript
const { verifyToken, checkPermission, checkRole } = require('./middleware/authMiddleware');

// Protect route with JWT
app.get('/api/protected', verifyToken, (req, res) => {
    res.json({ message: 'Protected data' });
});

// Check for specific permission
app.get('/api/users', verifyToken, checkPermission('VIEW_USERS'), (req, res) => {
    res.json({ message: 'Users data' });
});

// Check for specific role
app.get('/api/admin', verifyToken, checkRole('Admin'), (req, res) => {
    res.json({ message: 'Admin data' });
});

// Check multiple permissions (any one grants access)
app.get('/api/data', verifyToken, checkPermission('VIEW_DATA', 'ADMIN_ACCESS'), (req, res) => {
    res.json({ message: 'Data' });
});
```

## Testing with Postman/cURL

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Get Users (with token)
```bash
curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Create User
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"username":"newuser","password":"password123","email":"new@example.com"}'
```

## Security Considerations

1. **Change the JWT secret** in `.env` for production
2. **Use HTTPS** in production
3. **Implement rate limiting** for login attempts
4. **Add input validation** for all user inputs
5. **Enable CORS** only for trusted origins
6. **Use environment variables** for all sensitive data

## Troubleshooting

### Database Connection Error
- Verify MySQL is running
- Check database credentials in `.env`
- Ensure the database `rbac_db` exists

### Token Expired
- Tokens expire after 1 hour by default
- Login again to get a new token
- Adjust `JWT_EXPIRE` in `.env` to change expiration time

### Permission Denied
- Ensure the user has the required permission
- Check role-permission mappings in the database

## License

MIT License - Feel free to use this project for learning or production.

## Author

Built as a demonstration of Role-Based Access Control implementation.
