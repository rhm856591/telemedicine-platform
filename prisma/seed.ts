import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  // Create admin user
  const hashedAdminPassword = await bcrypt.hash("admin123", 10)
  const admin = await prisma.admin.upsert({
    where: { email: "admin@telemedicine.com" },
    update: {},
    create: {
      email: "admin@telemedicine.com",
      password: hashedAdminPassword,
      name: "System Administrator",
    },
  })

  // Create sample doctors
  const hashedDoctorPassword = await bcrypt.hash("doctor123", 10)

  const doctors = [
    {
      email: "dr.smith@telemedicine.com",
      name: "Dr. John Smith",
      speciality: "General Medicine",
      phone: "+1234567890",
    },
    {
      email: "dr.johnson@telemedicine.com",
      name: "Dr. Sarah Johnson",
      speciality: "Cardiology",
      phone: "+1234567891",
    },
    {
      email: "dr.williams@telemedicine.com",
      name: "Dr. Michael Williams",
      speciality: "Pediatrics",
      phone: "+1234567892",
    },
  ]

  for (const doctorData of doctors) {
    await prisma.doctor.upsert({
      where: { email: doctorData.email },
      update: {},
      create: {
        ...doctorData,
        password: hashedDoctorPassword,
      },
    })
  }

  // Create sample pharmacy devices
  const devices = [
    {
      deviceId: "PHARM001",
      name: "Downtown Pharmacy",
      address: "123 Main St, Downtown",
      latitude: 40.7128,
      longitude: -74.006,
    },
    {
      deviceId: "PHARM002",
      name: "Uptown Medical Center",
      address: "456 Oak Ave, Uptown",
      latitude: 40.7589,
      longitude: -73.9851,
    },
    {
      deviceId: "PHARM003",
      name: "Suburban Health Hub",
      address: "789 Pine Rd, Suburbs",
      latitude: 40.6892,
      longitude: -74.0445,
    },
  ]

  for (const deviceData of devices) {
    await prisma.pharmacyDevice.upsert({
      where: { deviceId: deviceData.deviceId },
      update: {},
      create: deviceData,
    })
  }

  console.log("Database seeded successfully!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
