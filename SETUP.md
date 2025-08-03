# Telemedicine Platform - Setup Guide

## Quick Start (5 minutes)

### 1. Prerequisites
- Node.js 18+ installed
- PostgreSQL 15+ running
- Git installed

### 2. Clone and Install
```bash
git clone <your-repo-url>
cd telemedicine-platform
npm install
```

### 3. Database Setup
```bash
# Create database
createdb telemedicine_db

# Copy environment file
cp .env.example .env

# Update .env with your database credentials
# DATABASE_URL="postgresql://your_username:your_password@localhost:5432/telemedicine_db"

# Generate Prisma client and push schema
npm run db:generate
npm run db:push

# Seed with sample data
npm run db:seed
```

### 4. Start the Application
```bash
# Start both frontend and backend with database setup
npm run dev:full

# Or start them separately
# Terminal 1: Start the backend server
npm run server

# Terminal 2: Start the Next.js frontend
npm run dev
```

### 5. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Device Simulator**: http://localhost:3000/device-simulator

## Demo Credentials

### Admin Login
- **Email**: admin@telemedicine.com
- **Password**: admin123

### Doctor Login
- **Email**: dr.smith@telemedicine.com
- **Password**: doctor123

## Application URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Device Simulator**: http://localhost:3000/device-simulator

## API Endpoints

### Authentication
- `POST /api/admin/login` - Admin login
- `POST /api/doctor/login` - Doctor login
- `POST /api/doctor/logout` - Doctor logout
- `POST /api/doctor/toggle-availability` - Toggle doctor availability

### Pharmacy Devices
- `POST /api/pharmacy-device/register` - Register a new pharmacy device
- `GET /api/pharmacy-devices` - Get all pharmacy devices

### Sessions
- `POST /api/session/initiate` - Initiate a new consultation session
- `POST /api/session/:id/start` - Start a session
- `POST /api/session/:id/complete` - Complete a session

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/doctors` - Get all doctors
- `GET /api/dashboard/sessions` - Get all sessions

## Project Structure

- `/app` - Next.js application pages
- `/components` - React components
- `/lib` - Utility functions and API client
- `/prisma` - Database schema and seed data
- `/server` - Express.js backend server
- `/public` - Static assets

## Troubleshooting

### Database Connection Issues

If you encounter database connection issues:

1. Ensure PostgreSQL is running
2. Check your `.env` file for correct credentials
3. Try running the database setup commands again

### Port Conflicts

If you encounter port conflicts:

1. Change the `PORT` in your `.env` file
2. Update the Socket.IO connection URL in `lib/socket.ts`

### WebSocket Connection Issues

If real-time updates aren't working:

1. Check that the backend server is running
2. Ensure the Socket.IO connection URL in `lib/socket.ts` matches your backend URL
3. Check browser console for connection errors

## Development Commands

```bash
# Start the server
npm run server

# Start the frontend
npm run dev

# Start both with database setup
npm run dev:full

# Database commands
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:seed      # Seed database with sample data
npm run db:setup     # Run all database commands

# Build for production
npm run build
```

## Need Help?

If you encounter any issues or have questions, please contact the development team.
