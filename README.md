# InfluesCO

A data-driven platform designed to solve a key challenge for marketers in Sri Lanka: finding the ideal YouTube influencers for their brand campaigns.

## Project Overview

InfluesCO analyzes Sri Lankan YouTube creators based on their content, engagement metrics, and audience demographics. The platform allows brands to input a campaign description and receive a curated list of the most suitable influencers, moving beyond simple popularity metrics to find the perfect fit.

## Technology Stack

- **Backend**: FastAPI (Python)
- **Database**: MongoDB with Beanie ODM
- **Frontend**: React with Material-UI
- **Authentication**: JWT with Refresh Tokens
- **Deployment**: Docker

## Features

- User authentication with two distinct roles: brand and admin
- Public registration page for new brand users
- Separate login pages for brand and admin users
- Google OAuth 2.0 integration for brand users
- Professional homepage with intuitive navigation
- SEO optimized for search engine indexing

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

## Getting Started

1. Clone the repository
2. Install backend dependencies: `pip install -r backend/requirements.txt`
3. Install frontend dependencies: `cd frontend && npm install`
4. Run with Docker: `docker-compose up`

## Development

### Backend

1. Navigate to the backend directory: `cd backend`
2. Create a virtual environment: `python -m venv venv`
3. Activate the virtual environment: `source venv/bin/activate` (Linux/Mac) or `venv\Scripts\activate` (Windows)
4. Install dependencies: `pip install -r requirements.txt`
5. Run the server: `uvicorn main:app --reload`

### Frontend

1. Navigate to the frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Run the development server: `npm start`