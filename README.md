# Role-Based Access Control (RBAC) System

A comprehensive RBAC system built with .NET Web API backend and React frontend, featuring JWT authentication and role-based route protection.

## 🏗️ Architecture

- **Backend**: .NET 9.0 Web API with Entity Framework Core
- **Frontend**: React 18 with React Router
- **Database**: SQL Server with automatic seeding
- **Authentication**: JWT tokens with role-based claims
- **Authorization**: Role-based middleware and route protection

## 🎯 Features

### Role-Based Access Control
- **Admin**: Full access to all features including user management
- **Editor**: Content creation and editing capabilities
- **Viewer**: Read-only access to content

### Security Features
- JWT-based authentication with role claims
- Protected API endpoints with `[Authorize]` attributes
- Frontend route guards based on user roles
- Dynamic UI elements based on permissions

### API Endpoints
- **Authentication**: `/api/auth/login`, `/api/auth/me`
- **Content**: `/api/content` (CRUD operations with role restrictions)
- **User Management**: `/api/usermanagement` (Admin only)

## 🚀 Quick Start

### Prerequisites
- .NET 9.0 SDK
- SQL Server (local or remote)
- Node.js 16+ and npm

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd RBAC.API
   ```

2. **Update connection string** in `appsettings.json`
   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Server=YOUR_SERVER;Database=RBAC;User Id=YOUR_USER;Password=YOUR_PASSWORD;TrustServerCertificate=true;"
   }
   ```

3. **Restore packages and run**
   ```bash
   dotnet restore
   dotnet run
   ```

4. **Access Swagger UI**: `https://localhost:7000/swagger`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd rbac-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm start
   ```

4. **Access application**: `http://localhost:3000`

## 🔐 Default Test Users

The system comes pre-seeded with test users:

| Username | Password | Role | Access Level |
|----------|----------|------|--------------|
| `admin` | `password123` | Admin | Full access + User management |
| `editor` | `password123` | Editor | Content creation/editing |
| `viewer` | `password123` | Viewer | Read-only content access |

## 🛡️ Security Implementation

### Backend Security
```csharp
// RBAC: Role-based authorization on controllers
[Authorize(Roles = "Admin,Editor")]
public IActionResult EditContent() { ... }

[Authorize(Roles = "Admin")]
public IActionResult ManageUsers() { ... }
```

### Frontend Security
```jsx
// RBAC: Protected routes with role requirements
<ProtectedRoute requiredRoles="Admin">
  <AdminPage />
</ProtectedRoute>

// RBAC: Dynamic UI based on user role
{hasRole('Admin') && <UserManagementButton />}
```

## 📁 Project Structure

```
RBAC/
├── RBAC.API/                 # Backend .NET Web API
│   ├── Controllers/         # API controllers with RBAC
│   ├── Models/             # Data models
│   ├── Services/           # JWT service
│   ├── Data/               # Entity Framework context
│   └── Program.cs          # Main configuration
├── rbac-frontend/           # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Role-specific pages
│   │   ├── services/       # API integration
│   │   ├── utils/          # Authentication utilities
│   │   └── App.jsx         # Main routing
│   └── package.json
└── README.md
```

## 🔧 Configuration

### JWT Settings
```json
"Jwt": {
  "Key": "YourSuperSecretKeyHere12345678901234567890",
  "Issuer": "RBAC.API",
  "Audience": "RBAC.Client"
}
```

### CORS Configuration
- Frontend origin: `http://localhost:3000`
- Backend origin: `https://localhost:7000`

## 🧪 Testing the System

### 1. Backend Testing
- Use Swagger UI to test API endpoints
- Verify JWT token generation and validation
- Test role-based access on protected endpoints

### 2. Frontend Testing
- Login with different user roles
- Verify route access restrictions
- Test dynamic UI elements based on roles

### 3. Security Testing
- Try accessing forbidden routes directly
- Verify JWT token expiration handling
- Test role-based API access

## 🚨 Security Notes

- **JWT Secret**: Change the default JWT secret in production
- **HTTPS**: Enable HTTPS in production environments
- **Database**: Use strong passwords and limit database access
- **CORS**: Restrict CORS origins in production

## 🔄 Database Operations

### Initial Setup
The database is automatically created and seeded on first run:
- Users table with default test accounts
- Content table with sample content
- Role-based permissions enforced at API level

### Schema Updates
```bash
# Generate migration
dotnet ef migrations add MigrationName

# Update database
dotnet ef database update
```

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection**
   - Verify SQL Server is running
   - Check connection string in `appsettings.json`
   - Ensure database user has appropriate permissions

2. **JWT Issues**
   - Check JWT configuration in `appsettings.json`
   - Verify token expiration settings
   - Check CORS configuration

3. **Frontend Build Issues**
   - Clear `node_modules` and reinstall
   - Check Node.js version compatibility
   - Verify proxy configuration in `package.json`

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info

### Content Endpoints
- `GET /api/content` - List all content (all roles)
- `GET /api/content/{id}` - Get specific content (all roles)
- `POST /api/content` - Create content (Admin, Editor)
- `PUT /api/content/{id}` - Update content (Admin, Editor)
- `DELETE /api/content/{id}` - Delete content (Admin only)

### User Management Endpoints
- `GET /api/usermanagement` - List users (Admin only)
- `POST /api/usermanagement` - Create user (Admin only)
- `PUT /api/usermanagement/{id}/role` - Update user role (Admin only)
- `DELETE /api/usermanagement/{id}` - Delete user (Admin only)


## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Check browser console and network tabs
4. Verify database connectivity

---

**Built with ❤️ for secure, role-based access control systems**
