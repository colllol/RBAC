# RBAC Frontend - React + Vite + Bootstrap 5

A modern React-based frontend for the RBAC (Role-Based Access Control) system.

## Tech Stack

- **React 19** - UI library
- **Vite** - Build tool and dev server
- **React Router DOM** - Client-side routing
- **Bootstrap 5** - UI framework
- **Bootstrap Icons** - Icon library
- **Axios** - HTTP client

## Features

- **Modern SPA** - Single Page Application with smooth navigation
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Role-Based UI** - Dynamic menu and features based on user permissions
- **Material Design** - Clean and modern UI with Bootstrap 5
- **Protected Routes** - Route protection based on authentication and permissions

## Pages

1. **Login** - User authentication with demo accounts
2. **Dashboard** - Overview with statistics and user info
3. **Users** - User management (CRUD operations)
4. **Roles** - Role management (CRUD operations)
5. **Permissions** - Permission management (CRUD operations)

## Getting Started

### Prerequisites

- Node.js 16+ and npm
- Backend server running on port 3000

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to:
```
http://localhost:5173
```

### Default Login Credentials

| Username | Password   | Role    |
|----------|------------|---------|
| admin    | admin123   | Admin   |
| manager  | manager123 | Manager |
| user     | user123    | User    |

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   └── ProtectedRoute.jsx    # Route protection component
│   ├── context/
│   │   └── AuthContext.jsx       # Authentication context
│   ├── pages/
│   │   ├── Login.jsx             # Login page
│   │   ├── Dashboard.jsx         # Dashboard layout
│   │   ├── DashboardHome.jsx     # Dashboard home view
│   │   ├── Users.jsx             # User management
│   │   ├── Roles.jsx             # Role management
│   │   └── Permissions.jsx       # Permission management
│   ├── services/
│   │   └── api.js                # API service layer
│   ├── App.jsx                   # Main app component
│   ├── index.css                 # Global styles
│   └── main.jsx                  # App entry point
├── index.html                    # HTML template
├── vite.config.js                # Vite configuration
└── package.json
```

## API Configuration

The development server proxies API requests to the backend:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000/api`

API requests are automatically proxied through Vite.

## Building for Production

```bash
npm run build
```

This creates an optimized build in the `dist/` folder.

To preview the production build locally:

```bash
npm run preview
```

## Features by Role

### Admin
- Full access to all features
- Can manage users, roles, and permissions

### Manager
- View dashboard
- View and edit users
- View roles
- View products (if implemented)

### User
- View dashboard
- View products (if implemented)

## Styling

The app uses Bootstrap 5 with custom CSS for:
- Modern gradient effects
- Smooth animations
- Responsive sidebar
- Card-based layouts
- Custom form components

## License

MIT License
