# InfluesCO Frontend

A modern React + TypeScript frontend for InfluesCO, the data-driven platform for finding ideal YouTube influencers in Sri Lanka.

## Features

- **Modern Tech Stack**: React 19 + TypeScript + Vite
- **Responsive Design**: Tailwind CSS with mobile-first approach
- **Authentication System**: 
  - Brand user registration and login
  - Admin login with role-based access
  - Google OAuth integration for brands
  - JWT token management
- **User Interface**:
  - Clean, professional design
  - Separate dashboards for brands and admins
  - Protected routes with role-based access
  - Toast notifications for user feedback
  - Loading states and error handling

## Quick Start

### Prerequisites
- Node.js 18+ 
- Backend server running on http://localhost:8000

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Open your browser**: http://localhost:5173

### Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── Navbar.tsx          # Navigation component
│   └── ProtectedRoute.tsx  # Route protection wrapper
├── contexts/
│   └── AuthContext.tsx     # Authentication state management
├── pages/
│   ├── Home.tsx           # Landing page
│   ├── BrandLogin.tsx     # Brand user login
│   ├── AdminLogin.tsx     # Admin login
│   ├── BrandRegister.tsx  # Brand user registration
│   ├── BrandDashboard.tsx # Brand user dashboard
│   ├── AdminDashboard.tsx # Admin dashboard
│   └── Profile.tsx        # User profile page
├── services/
│   └── api.ts            # API client configuration
├── App.tsx               # Main application component
├── main.tsx             # Application entry point
├── index.css            # Global styles + Tailwind
└── vite-env.d.ts        # TypeScript definitions
```

## Authentication Flow

### Brand Users
1. **Registration**: Public registration form
2. **Login**: Email/password or Google OAuth
3. **Dashboard**: Access to influencer discovery tools

### Admin Users
1. **Login**: Email/password only (no public registration)
2. **Dashboard**: Platform management tools

### Google OAuth Flow
1. User clicks "Continue with Google"
2. Redirected to Google for authorization
3. Google redirects back to backend callback
4. Backend handles user creation/login
5. Frontend receives JWT token

## API Integration

The frontend connects to the FastAPI backend at `http://localhost:8000`:

- **Authentication**: `/auth/*` endpoints
- **User Management**: User profiles and settings
- **Protected Routes**: JWT token verification

## Styling

Uses Tailwind CSS for consistent, responsive design:

- **Color Scheme**: Blue primary, gray neutrals
- **Components**: Custom button and input styles
- **Layout**: Mobile-first responsive grid
- **Typography**: Clean, professional fonts

## Key Components

### AuthContext
Manages authentication state across the application:
- User login/logout
- JWT token storage
- Role-based access control
- Google OAuth integration

### ProtectedRoute
Wraps components that require authentication:
- Checks user authentication status
- Enforces role-based access (brand/admin)
- Redirects unauthenticated users

### Navigation
Dynamic navigation based on user state:
- Anonymous: Home, Login, Register
- Authenticated: Dashboard, Profile, Logout
- Role-specific menu items

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Environment Configuration

No environment variables needed for development. The API base URL is configured to `http://localhost:8000` in `src/services/api.ts`.

For production, update the API base URL in the api service.

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Development Notes

- **Hot Reload**: Vite provides instant hot module replacement
- **TypeScript**: Full type safety throughout
- **ESLint**: Configured for React and TypeScript
- **Tailwind**: IntelliSense support for CSS classes

## Next Steps

The frontend is ready for extending with:
- Influencer discovery interface
- Campaign management tools
- Analytics dashboards
- Real-time notifications
- File upload functionality

Perfect foundation for building the complete InfluesCO platform! 🚀
