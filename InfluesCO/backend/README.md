# InfluesCO Backend

A FastAPI-based backend for InfluesCO, a data-driven platform designed to help marketers in Sri Lanka find the ideal YouTube influencers for their brand campaigns.

## Features

- **Clean Architecture**: Organized into routes, models, services, and dependencies
- **Authentication System**: 
  - JWT token-based authentication with bcrypt password hashing
  - Role-based access control (Brand and Admin users)
  - Separate login endpoints for brands and admins
  - Google OAuth2.0 integration for brand users
- **Database**: MongoDB with Beanie ODM for automatic database creation
- **API Documentation**: Automatic OpenAPI/Swagger documentation

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application entry point
│   ├── config.py            # Configuration settings
│   ├── database.py          # Database connection and initialization
│   ├── dependencies.py      # FastAPI dependencies for authentication
│   ├── models/
│   │   ├── __init__.py
│   │   └── user.py          # User models and schemas
│   ├── services/
│   │   ├── __init__.py
│   │   ├── auth_service.py  # Authentication business logic
│   │   └── google_oauth_service.py  # Google OAuth integration
│   └── routes/
│       ├── __init__.py
│       └── auth.py          # Authentication endpoints
├── .env.example             # Environment variables template
├── .gitignore
├── requirements.txt
├── run.py                   # Development server runner
└── README.md
```

## Quick Start

1. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Set Up Environment**
   ```bash
   copy .env.example .env
   ```
   
   Edit `.env` and configure:
   - `SECRET_KEY`: A unique JWT signing secret. Generate one with `python -c "import secrets; print(secrets.token_urlsafe(32))"` and store it in `.env` or your deployment's secret manager.
   - `GEMINI_API_KEY`: Server-side Gemini key for influencer search. Set `GEMINI_MODEL` if your project uses a different model.
   - `MONGODB_URL`: MongoDB connection URL
   - `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`: Google OAuth credentials

3. **Start MongoDB**
   Make sure MongoDB is running on your system or use MongoDB Atlas.

4. **Run the Server**
   ```bash
   python run.py
   ```
   
   The server will start at `http://localhost:8000`

## API Endpoints

### Authentication

#### Brand Users
- `POST /auth/register` - Register new brand user
- `POST /auth/login/brand` - Brand user login
- `GET /auth/google/login` - Initiate Google OAuth login
- `GET /auth/google/callback` - Google OAuth callback
- `GET /auth/brand/profile` - Get brand user profile (requires auth)

#### Admin Users  
- `POST /auth/login/admin` - Admin user login
- `GET /auth/admin/profile` - Get admin user profile (requires auth)

#### General
- `GET /auth/me` - Get current user info
- `POST /auth/logout` - Logout current user

### System
- `GET /` - API information
- `GET /health` - Health check
- `GET /docs` - Interactive API documentation
- `GET /redoc` - Alternative API documentation

## User Roles

1. **Brand**: Regular users who can register publicly and use Google OAuth
2. **Admin**: Administrative users with elevated privileges (manual creation required)

## Authentication Flow

### Brand Users
1. **Registration**: Public registration via `/auth/register`
2. **Login**: Email/password via `/auth/login/brand` OR Google OAuth via `/auth/google/login`
3. **Token**: Receive JWT token for subsequent API calls

### Admin Users
1. **Login**: Email/password via `/auth/login/admin` (admin accounts created manually)
2. **Token**: Receive JWT token for subsequent API calls

## Database Models

### User Model
- `email`: Unique email address
- `password_hash`: Bcrypt hashed password (optional for OAuth users)
- `full_name`: User's full name
- `role`: "brand" or "admin"
- `is_active`: Account status
- `is_verified`: Email verification status
- `google_id`: Google OAuth ID (optional)
- `profile_image`: Profile image URL
- `created_at` / `updated_at`: Timestamps

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based access control
- CORS protection
- Input validation with Pydantic
- Secure password requirements (min 8 characters)

## Development

The application uses:
- **FastAPI**: Modern, fast web framework
- **Beanie**: Async MongoDB ODM
- **Pydantic**: Data validation and serialization
- **JWT**: Secure token authentication
- **bcrypt**: Password hashing
- **Google OAuth**: Social authentication

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `SECRET_KEY` | JWT secret key | Required |
| `ALGORITHM` | JWT algorithm | HS256 |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiry time | 30 |
| `MONGODB_URL` | MongoDB connection URL | mongodb://localhost:27017 |
| `DATABASE_NAME` | Database name | influes_co |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | Required |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | Required |
| `GOOGLE_REDIRECT_URI` | OAuth callback URL | http://localhost:8000/auth/google/callback |
| `ALLOWED_ORIGINS` | CORS allowed origins | http://localhost:3000,http://localhost:8080 |

## Next Steps

This foundation provides:
- ✅ User authentication and authorization
- ✅ Role-based access control
- ✅ Google OAuth integration
- ✅ Database setup with MongoDB/Beanie
- ✅ Clean project structure

Ready for extending with:
- YouTube influencer data models
- Campaign management features
- Analytics and matching algorithms
- Admin dashboard functionality
- API rate limiting and caching
