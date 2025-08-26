# InfluesCO Technical Specification

## Project Overview
InfluesCO is a data-driven platform designed to help marketers in Sri Lanka find ideal YouTube influencers for their brand campaigns. The platform analyzes Sri Lankan YouTube creators based on their content, engagement metrics, and audience demographics.

## Architecture
```mermaid
graph TD
    A[Frontend - React + MUI] --> B[API Gateway]
    B --> C[FastAPI Backend]
    C --> D[MongoDB Atlas with Beanie ODM]
    C --> E[Authentication Service]
    E --> F[JWT Token Management]
    E --> G[Google OAuth 2.0]
    C --> H[Role-Based Access Control]
    H --> I[Brand Users]
    H --> J[Admin Users]
```

## Technology Stack
- Backend: FastAPI (Python)
- Database: MongoDB Atlas with Beanie ODM
- Frontend: React with Material-UI
- Authentication: JWT with Refresh Tokens
- Token Storage: HTTP-only cookies

## Project Structure
```
influesco/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   ├── tests/
│   └── main.py
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       └── App.js
└── docker-compose.yml
```

## Authentication Flow
1. User registration (Brand only, public)
2. User login (separate pages for Brand and Admin)
3. JWT token generation with refresh token
4. HTTP-only cookie storage
5. Role-based access control

## Database Models
- User (Brand/Admin)
- Influencer (to be implemented later)
- Campaign (to be implemented later)

## API Endpoints
### Authentication
- POST /api/auth/register (Brand)
- POST /api/auth/login (Brand/Admin)
- POST /api/auth/refresh
- POST /api/auth/logout
- GET /api/auth/google-login
- GET /api/auth/google-callback

### User Management
- GET /api/users/me
- PUT /api/users/me