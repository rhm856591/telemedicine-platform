const { spawn } = require("child_process")
const path = require("path")
const fs = require("fs")

console.log("🚀 Starting Telemedicine Platform...\n")

// Check if .env file exists
if (!fs.existsSync(path.join(process.cwd(), ".env"))) {
  console.log("⚠️ No .env file found. Creating default .env file...")
  const defaultEnv = `# Database Configuration
DATABASE_URL="postgresql://postgres:password@localhost:5432/telemedicine_db"

# JWT Secret for Authentication
JWT_SECRET="your-super-secret-jwt-key-here"

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
CORS_ORIGIN="http://localhost:3000,http://127.0.0.1:3000"
`
  fs.writeFileSync(path.join(process.cwd(), ".env"), defaultEnv)
  console.log("✅ Default .env file created")
}

console.log("🔄 Setting up database...")

// Run database setup
const dbSetup = spawn("npm", ["run", "db:setup"], {
  stdio: "inherit",
  shell: true,
  cwd: process.cwd(),
})

const FRONTEND_DELAY_MS = 3000;

dbSetup.on("close", (code) => {
  if (code !== 0) {
    console.warn(`⚠️ Database setup encountered issues with code ${code}`)
    console.warn('⚠️ Continuing with application startup anyway...')
  } else {
    console.log("✅ Database setup complete")
  }
  
  console.log("🚀 Starting backend server...")
  
  // Start the backend server
  const backend = spawn("npm", ["run", "server"], {
    stdio: "inherit",
    shell: true,
    cwd: process.cwd(),
  })

  // Wait a bit for backend to start, then start frontend
  console.log(`⏳ Waiting ${FRONTEND_DELAY_MS}ms before starting frontend...`)
  setTimeout(() => {
    console.log("🚀 Starting frontend...")
    const frontend = spawn("npx", ["next", "dev"], {
      stdio: "inherit",
      shell: true,
      cwd: process.cwd(),
    })

    frontend.on("close", (code) => {
      console.log(`Frontend process exited with code ${code}`)
      backend.kill()
      process.exit(code)
    })
    
    backend.on("close", (code) => {
      console.log(`Backend process exited with code ${code}`)
      frontend.kill()
      process.exit(code)
    })
    
    process.on("SIGINT", () => {
      console.log("Received SIGINT. Shutting down gracefully...")
      frontend.kill()
      backend.kill()
    })
    
    process.on("SIGTERM", () => {
      console.log("Received SIGTERM. Shutting down gracefully...")
      frontend.kill()
      backend.kill()
    })
  }, FRONTEND_DELAY_MS)
})

// Handle process termination
process.on("SIGINT", () => {
  console.log("\n🛑 Shutting down...")
  backend.kill()
  process.exit()
})
