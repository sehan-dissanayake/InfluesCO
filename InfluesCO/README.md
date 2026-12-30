# InfluesCO - Influencer Marketing Platform

A data-driven platform designed to solve a key challenge for marketers in Sri Lanka: finding the ideal YouTube influencers for brand campaigns.

Configure your own data sources to run the pipelines and notebooks. The Git checkout excludes raw dataset exports, generated logs, and saved notebook outputs.

## 🎯 Project Overview

InfluesCO connects brands with the perfect YouTube influencers through intelligent matching, comprehensive analytics, and streamlined campaign management.

### Key Features
- **Influencer Discovery**: Advanced search and filtering for YouTube creators
- **Data-Driven Matching**: Algorithm-based influencer recommendations
- **Campaign Management**: End-to-end campaign tracking and analytics
- **Secure Authentication**: JWT-based auth with Google OAuth integration
- **Role-Based Access**: Separate interfaces for brands and platform administrators

## 🏗️ Architecture

### Full-Stack Application
- **Backend**: FastAPI + MongoDB + JWT Authentication
- **Frontend**: React 19 + TypeScript + Tailwind CSS
- **Database**: MongoDB with Beanie ODM
- **Authentication**: JWT tokens + Google OAuth 2.0

### Project Structure
```
InfluesCO/
├── backend/                    # FastAPI backend
│   ├── app/
│   │   ├── api/               # API routes
│   │   ├── core/              # Core configuration
│   │   ├── models/            # Database models
│   │   ├── services/          # Business logic
│   │   └── dependencies/      # Dependency injection
│   ├── requirements.txt       # Python dependencies
│   └── README.md             # Backend documentation
├── frontend/                  # React frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── contexts/          # React contexts
│   │   ├── pages/             # Page components
│   │   └── services/          # API client
│   ├── package.json          # Node dependencies
│   └── README.md             # Frontend documentation
└── README.md                 # This file
```

## 🚀 Quick Start

### Prerequisites
- **Python 3.8+** for backend
- **Node.js 18+** for frontend
- **MongoDB** database (local or Atlas)
- **Google OAuth** credentials (for social auth)

### 1. Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn app.main:app --reload
```

Backend will be available at: **http://localhost:8000**

### 2. Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at: **http://localhost:5173**

### 3. Database Configuration

Update `backend/app/core/database.py` with your MongoDB connection string:

```python
MONGODB_URL = "mongodb://localhost:27017"  # Local MongoDB
# OR
MONGODB_URL = "mongodb+srv://user:pass@cluster.mongodb.net"  # MongoDB Atlas
```

### 4. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add redirect URIs:
   - `http://localhost:8000/auth/google/callback`
6. Update `backend/app/core/config.py` with your credentials

## 🔐 Authentication System

### User Types
- **Brands**: Can register publicly, access influencer discovery tools
- **Admins**: Platform administrators with management access

### Authentication Flow
1. **Brand Registration**: Email/password signup with email verification
2. **Google OAuth**: One-click registration/login for brands
3. **JWT Tokens**: Secure session management
4. **Role-Based Access**: Different permissions for brands vs admins

### Available Endpoints

#### Authentication
- `POST /auth/register` - Brand user registration
- `POST /auth/login` - Email/password login
- `GET /auth/google/login` - Initiate Google OAuth
- `GET /auth/google/callback` - Handle OAuth callback
- `POST /auth/refresh` - Refresh JWT token

#### User Management
- `GET /auth/me` - Get current user profile
- `PUT /auth/me` - Update user profile

## 🎨 User Interface

### Design System
- **Framework**: React 19 with TypeScript
- **Styling**: Tailwind CSS
- **Components**: Custom component library
- **Responsive**: Mobile-first design approach

### Pages & Features
- **Home**: Landing page with platform overview
- **Authentication**: Login, register, and OAuth flows
- **Brand Dashboard**: Influencer discovery and campaign tools
- **Admin Dashboard**: Platform management interface
- **Profile**: User settings and account management

## 📊 API Documentation

Once the backend is running, visit:
- **Interactive API Docs**: http://localhost:8000/docs
- **ReDoc Documentation**: http://localhost:8000/redoc

## 🧪 Testing

### Backend Testing
```bash
cd backend
pytest tests/
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 🚀 Deployment

### Backend Deployment
- Deploy to services like **Heroku**, **Railway**, or **DigitalOcean**
- Set environment variables for database and OAuth
- Use **Gunicorn** or **Uvicorn** for production server

### Frontend Deployment
- Build for production: `npm run build`
- Deploy to **Vercel**, **Netlify**, or **AWS S3**
- Update API base URL in `src/services/api.ts`

## 🛡️ Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Security**: Secure token generation and validation
- **CORS Protection**: Configured for frontend domain
- **Input Validation**: Pydantic models for data validation
- **OAuth Security**: Google OAuth 2.0 integration

## 🔄 Development Workflow

1. **Backend First**: API endpoints and data models
2. **Database Setup**: MongoDB collections and indexes
3. **Authentication**: JWT and OAuth implementation
4. **Frontend Integration**: React components and API calls
5. **Testing**: Unit and integration tests
6. **Deployment**: Production deployment and monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if needed
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check existing GitHub issues
2. Create a new issue with detailed description
3. Include steps to reproduce any bugs

---

**InfluesCO** - Connecting Sri Lankan brands with the perfect YouTube influencers! 🇱🇰 ✨
