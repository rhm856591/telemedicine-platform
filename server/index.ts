import express from "express"
import cors from "cors"
import { createServer } from "http"
import { Server } from "socket.io"
import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import { PrismaClient } from "@prisma/client"
import * as dotenv from "dotenv"  // Import dotenv for environment variables

// Load environment variables
dotenv.config()

const app = express()
const server = createServer(app)
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : ["http://localhost:3000", "http://127.0.0.1:3000"],
    methods: ["GET", "POST"],
    credentials: true,
  },
})

const prisma = new PrismaClient()
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production"

// Middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : ["http://localhost:3000", "http://127.0.0.1:3000"],
    credentials: true,
  }),
)
app.use(express.json())

// Add request logging
app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`)
  next()
})

// Middleware for authentication
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers["authorization"]
  const token = authHeader && authHeader.split(" ")[1]

  if (!token) {
    return res.status(401).json({ error: "Access token required" })
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      console.log("JWT verification error:", err)
      return res.status(403).json({ error: "Invalid or expired token" })
    }
    req.user = user
    next()
  })
}

// Audit logging function
const createAuditLog = async (
  action: string,
  entity: string,
  entityId: string,
  userId?: string,
  userType?: string,
  details?: any,
) => {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entity,
        entityId,
        userId,
        userType,
        details,
      },
    })
  } catch (error) {
    console.error("Audit log error:", error)
  }
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() })
})

// Admin Authentication Routes
app.post("/api/admin/register", async (req, res) => {
  try {
    const { email, password, name } = req.body

    if (!email || !password || !name) {
      return res.status(400).json({ error: "Email, password, and name are required" })
    }

    // Check if admin with this email already exists
    const existingAdmin = await prisma.admin.findUnique({
      where: { email },
    })

    if (existingAdmin) {
      return res.status(400).json({ error: "Email already registered" })
    }

    // Hash password and create admin
    const hashedPassword = await bcrypt.hash(password, 10)
    const admin = await prisma.admin.create({
      data: {
        email,
        password: hashedPassword,
        name,
      },
    })

    await createAuditLog("REGISTER", "ADMIN", admin.id, admin.id, "admin")

    // Generate token
    const token = jwt.sign({ id: admin.id, email: admin.email, type: "admin" }, JWT_SECRET, { expiresIn: "24h" })

    res.json({ token, admin: { id: admin.id, email: admin.email, name: admin.name } })
  } catch (error) {
    console.error("Admin registration error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.post("/api/admin/login", async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" })
    }

    const admin = await prisma.admin.findUnique({
      where: { email },
    })

    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    const token = jwt.sign({ id: admin.id, email: admin.email, type: "admin" }, JWT_SECRET, { expiresIn: "24h" })

    await createAuditLog("LOGIN", "ADMIN", admin.id, admin.id, "admin")

    res.json({ token, admin: { id: admin.id, email: admin.email, name: admin.name } })
  } catch (error) {
    console.error("Admin login error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Doctor Authentication Routes
app.post("/api/doctor/register", async (req, res) => {
  try {
    const { email, password, name, speciality } = req.body

    if (!email || !password || !name || !speciality) {
      return res.status(400).json({ error: "Email, password, name, and speciality are required" })
    }

    // Check if doctor with this email already exists
    const existingDoctor = await prisma.doctor.findUnique({
      where: { email },
    })

    if (existingDoctor) {
      return res.status(400).json({ error: "Email already registered" })
    }

    // Hash password and create doctor
    const hashedPassword = await bcrypt.hash(password, 10)
    const doctor = await prisma.doctor.create({
      data: {
        email,
        password: hashedPassword,
        name,
        speciality,
        phone: "", // Adding an empty phone field as it's required in the schema
        isOnline: false,
        isAvailable: false,
      },
    })

    await createAuditLog("REGISTER", "DOCTOR", doctor.id, doctor.id, "doctor")

    // Generate token
    const token = jwt.sign({ id: doctor.id, email: doctor.email, type: "doctor" }, JWT_SECRET, { expiresIn: "24h" })

    res.json({ token, doctor: { id: doctor.id, email: doctor.email, name: doctor.name, speciality: doctor.speciality } })
  } catch (error) {
    console.error("Doctor registration error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.post("/api/doctor/login", async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" })
    }

    const doctor = await prisma.doctor.findUnique({
      where: { email },
    })

    if (!doctor || !(await bcrypt.compare(password, doctor.password))) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    // Update doctor online status
    await prisma.doctor.update({
      where: { id: doctor.id },
      data: { isOnline: true },
    })

    const token = jwt.sign({ id: doctor.id, email: doctor.email, type: "doctor" }, JWT_SECRET, { expiresIn: "24h" })

    await createAuditLog("LOGIN", "DOCTOR", doctor.id, doctor.id, "doctor")

    // Emit doctor status update
    io.emit("doctorStatusUpdate", {
      doctorId: doctor.id,
      isOnline: true,
      isAvailable: doctor.isAvailable,
    })

    res.json({ token, doctor: { id: doctor.id, email: doctor.email, name: doctor.name } })
  } catch (error) {
    console.error("Doctor login error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.post("/api/doctor/logout", authenticateToken, async (req, res) => {
  try {
    const doctorId = (req as any).user.id

    await prisma.doctor.update({
      where: { id: doctorId },
      data: { isOnline: false, isAvailable: false },
    })

    await createAuditLog("LOGOUT", "DOCTOR", doctorId, doctorId, "doctor")

    // Emit doctor status update
    io.emit("doctorStatusUpdate", {
      doctorId,
      isOnline: false,
      isAvailable: false,
    })

    res.json({ message: "Logged out successfully" })
  } catch (error) {
    console.error("Doctor logout error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.post("/api/doctor/toggle-availability", authenticateToken, async (req, res) => {
  try {
    const doctorId = (req as any).user.id
    const { isAvailable } = req.body

    const doctor = await prisma.doctor.update({
      where: { id: doctorId },
      data: { isAvailable: Boolean(isAvailable) },
    })

    await createAuditLog("AVAILABILITY_TOGGLE", "DOCTOR", doctorId, doctorId, "doctor", { isAvailable })

    // Emit doctor status update
    io.emit("doctorStatusUpdate", {
      doctorId,
      isOnline: doctor.isOnline,
      isAvailable: doctor.isAvailable,
    })

    res.json({ doctor })
  } catch (error) {
    console.error("Toggle availability error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Pharmacy Device Routes
app.post("/api/pharmacy-device/register", async (req, res) => {
  try {
    const { deviceId, name, address, latitude, longitude } = req.body

    if (!deviceId || !name || !address || !latitude || !longitude) {
      return res.status(400).json({ error: "All fields are required" })
    }

    const device = await prisma.pharmacyDevice.create({
      data: {
        deviceId,
        name,
        address,
        latitude: Number.parseFloat(latitude),
        longitude: Number.parseFloat(longitude),
      },
    })

    await createAuditLog("REGISTER", "PHARMACY_DEVICE", device.id, undefined, undefined, { deviceId, name })

    res.json({ device })
  } catch (error: any) {
    console.error("Device registration error:", error)
    if (error.code === "P2002") {
      return res.status(400).json({ error: "Device ID already exists" })
    }
    res.status(500).json({ error: "Internal server error" })
  }
})

app.get("/api/pharmacy-devices", authenticateToken, async (req, res) => {
  try {
    const devices = await prisma.pharmacyDevice.findMany({
      orderBy: { createdAt: "desc" },
    })
    res.json({ devices })
  } catch (error) {
    console.error("Get devices error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Session Management Routes
app.post("/api/session/initiate", async (req, res) => {
  try {
    const { deviceId, patientName, patientPhone, patientAge, patientGender } = req.body

    if (!deviceId || !patientName || !patientPhone) {
      return res.status(400).json({ error: "Device ID, patient name, and phone are required" })
    }

    // Find the pharmacy device
    const device = await prisma.pharmacyDevice.findUnique({
      where: { deviceId },
    })

    if (!device) {
      return res.status(404).json({ error: "Device not found" })
    }

    // Create or find patient
    let patient = await prisma.patient.findFirst({
      where: { phone: patientPhone },
    })

    if (!patient) {
      patient = await prisma.patient.create({
        data: {
          name: patientName,
          phone: patientPhone,
          age: patientAge ? Number.parseInt(patientAge) : null,
          gender: patientGender,
        },
      })
    }

    // Find available doctor
    const availableDoctor = await prisma.doctor.findFirst({
      where: {
        isOnline: true,
        isAvailable: true,
      },
    })

    if (!availableDoctor) {
      return res.status(404).json({ error: "No available doctors at the moment" })
    }

    // Create session
    const session = await prisma.session.create({
      data: {
        doctorId: availableDoctor.id,
        patientId: patient.id,
        pharmacyDeviceId: device.id,
        status: "PENDING",
      },
      include: {
        doctor: true,
        patient: true,
        pharmacyDevice: true,
      },
    })

    await createAuditLog("INITIATE", "SESSION", session.id, undefined, undefined, { deviceId, patientName })

    // Emit new session event
    io.emit("newSession", session)

    res.json({ session })
  } catch (error) {
    console.error("Session initiation error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.post("/api/session/:id/start", authenticateToken, async (req, res) => {
  try {
    const sessionId = req.params.id

    const session = await prisma.session.update({
      where: { id: sessionId },
      data: {
        status: "ACTIVE",
        startTime: new Date(),
      },
      include: {
        doctor: true,
        patient: true,
        pharmacyDevice: true,
      },
    })

    await createAuditLog("START", "SESSION", sessionId, (req as any).user.id, (req as any).user.type)

    // Emit session update
    io.emit("sessionUpdate", session)

    res.json({ session })
  } catch (error) {
    console.error("Start session error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.post("/api/session/:id/complete", authenticateToken, async (req, res) => {
  try {
    const sessionId = req.params.id
    const { notes } = req.body

    const session = await prisma.session.update({
      where: { id: sessionId },
      data: {
        status: "COMPLETED",
        endTime: new Date(),
        notes: notes || "Session completed",
      },
      include: {
        doctor: true,
        patient: true,
        pharmacyDevice: true,
      },
    })

    await createAuditLog("COMPLETE", "SESSION", sessionId, (req as any).user.id, (req as any).user.type, { notes })

    // Emit session update
    io.emit("sessionUpdate", session)

    res.json({ session })
  } catch (error) {
    console.error("Complete session error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Dashboard Data Routes
app.get("/api/dashboard/stats", authenticateToken, async (req, res) => {
  try {
    const [onlineDoctors, activeSessions, totalDevices, todaySessions] = await Promise.all([
      prisma.doctor.count({ where: { isOnline: true } }),
      prisma.session.count({ where: { status: "ACTIVE" } }),
      prisma.pharmacyDevice.count({ where: { isActive: true } }),
      prisma.session.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
    ])

    res.json({
      onlineDoctors,
      activeSessions,
      totalDevices,
      todaySessions,
    })
  } catch (error) {
    console.error("Dashboard stats error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.get("/api/dashboard/doctors", authenticateToken, async (req, res) => {
  try {
    const doctors = await prisma.doctor.findMany({
      select: {
        id: true,
        name: true,
        speciality: true,
        isOnline: true,
        isAvailable: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
    })
    res.json({ doctors })
  } catch (error) {
    console.error("Get doctors error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.get("/api/dashboard/sessions", authenticateToken, async (req, res) => {
  try {
    const sessions = await prisma.session.findMany({
      include: {
        doctor: { select: { name: true, speciality: true } },
        patient: { select: { name: true, phone: true } },
        pharmacyDevice: { select: { name: true, address: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    })
    res.json({ sessions })
  } catch (error) {
    console.error("Get sessions error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id)

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id)
  })
})

// Error handling middleware
app.use((err: any, req: any, res: any, next: any) => {
  console.error("Unhandled error:", err)
  res.status(500).json({ error: "Internal server error" })
})

const PORT = parseInt(process.env.PORT || '5000', 10)

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📊 Admin Dashboard: http://localhost:3000/dashboard`)
  console.log(`👨‍⚕️ Doctor Portal: http://localhost:3000/doctor-dashboard`)
  console.log(`📱 Device Simulator: http://localhost:3000/device-simulator`)
})

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully")
  await prisma.$disconnect()
  process.exit(0)
})

process.on("SIGINT", async () => {
  console.log("SIGINT received, shutting down gracefully")
  await prisma.$disconnect()
  process.exit(0)
})
