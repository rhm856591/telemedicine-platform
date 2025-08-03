# Telemedicine Platform - Full Stack Developer Assignment

A comprehensive telemedicine platform with admin panel and backend APIs for managing doctor-patient interactions, pharmacy device registration, and real-time session management.

## 🚀 Features

### Backend API
- **Authentication & Authorization**: JWT-based auth for admins and doctors
- **Pharmacy Device Management**: Register devices with GPS coordinates
- **Doctor Management**: Login/logout with availability toggle
- **Session Management**: Initiate, start, and complete consultations
- **Real-time Updates**: WebSocket integration for live status updates
- **Audit Logging**: Complete audit trail for all system actions

### Admin Dashboard
- **Real-time Dashboard**: Live stats and monitoring
- **Doctor Management**: View online doctors and availability
- **Session Monitoring**: Track active and completed sessions
- **Device Activity Map**: Geographic view of pharmacy devices
- **Responsive Design**: Mobile-friendly interface

### Doctor Portal
- **Availability Toggle**: Control consultation availability
- **Session Management**: Start and complete patient consultations
- **Real-time Notifications**: Instant updates for new sessions

## 🛠 Tech Stack

- **Backend**: Node.js, Express.js, Socket.io
- **Frontend**: Next.js 14, React, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens
- **Real-time**: WebSocket (Socket.io)
- **Styling**: Tailwind CSS, shadcn/ui
- **Deployment**: Docker & Docker Compose

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 15+
- npm or yarn
- Docker (optional)

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd telemedicine-platform
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
```bash
cp .env.example .env
```

Update the `.env` file with your database credentials:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/telemedicine_db"
JWT_SECRET="your-super-secret-jwt-key-here"
PORT=5000
CORS_ORIGIN="http://localhost:3000,http://127.0.0.1:3000"
```

### 4. Database Setup
```bash
# Generate Prisma client
npm run db:generate

# Push database schema
npm run db:push

# Seed database with sample data
npm run db:seed

# Or run all database commands at once
npm run db:setup
```

### 5. Start the Application

#### Development Mode (All-in-One)
```bash
# Start both frontend and backend with automatic database setup
npm run dev:full
```

#### Development Mode (Separate Terminals)
```bash
# Terminal 1: Start the backend server
npm run server

# Terminal 2: Start the Next.js frontend
npm run dev
```

#### Using Docker
```bash
docker-compose up --build
```

## 🔐 Demo Credentials

### Admin Login
- **Email**: admin@telemedicine.com
- **Password**: admin123

### Doctor Login
- **Email**: dr.smith@telemedicine.com
- **Password**: doctor123

## 🌐 Application URLs

- **Admin Dashboard**: http://localhost:3000
- **Doctor Portal**: http://localhost:3000/doctor-dashboard
- **Device Simulator**: http://localhost:3000/device-simulator
- **Backend API**: http://localhost:5000

## 📱 Testing the Platform

### 1. Register a Pharmacy Device
1. Go to http://localhost:3000/device-simulator
2. Fill in the device registration form
3. Click "Register Device"

### 2. Login as Doctor
1. Go to http://localhost:3000/doctor-dashboard
2. Login with doctor credentials
3. Toggle availability to "Available"

### 3. Initiate a Session
1. Go back to device simulator
2. Fill in patient details
3. Click "Start Consultation"

### 4. Monitor via Admin Dashboard
1. Login as admin at http://localhost:3000
2. View real-time statistics and active sessions

## 🧪 API Endpoints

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

## 📂 Project Structure

```
telemedicine-platform/
├── app/                    # Next.js app directory
│   ├── dashboard/         # Admin dashboard
│   ├── doctor-dashboard/  # Doctor portal
│   ├── device-simulator/  # Device testing tool
│   └── globals.css        # Global styles
├── components/            # React components
├── lib/                   # Utility libraries
├── prisma/                # Database schema & seed
├── server/                # Express.js backend
├── .env                   # Environment variables
└── package.json           # Dependencies
```

## 🛠️ Development Commands

```bash
# Start both frontend and backend with database setup
npm run dev:full

# Start the backend server
npm run server

# Start the frontend
npm run dev

# Database commands
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:seed      # Seed database with sample data
npm run db:setup     # Run all database commands

# Build for production
npm run build
```

## 🐳 Docker Deployment

```bash
# Build and start all services
docker-compose up --build -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 🚀 Production Considerations

1. Use a production-grade database with proper backups
2. Set up SSL/TLS for secure communication
3. Implement rate limiting and additional security measures
4. Use a process manager like PM2 for Node.js applications
5. Set up monitoring and alerting

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -am 'Add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
