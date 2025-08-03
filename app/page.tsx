"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { apiService } from "@/lib/api"
import { Activity, Shield, Stethoscope, UserPlus, LogIn } from "lucide-react"

export default function LoginPage() {
  const [adminCredentials, setAdminCredentials] = useState({ email: "", password: "", name: "" })
  const [doctorCredentials, setDoctorCredentials] = useState({ email: "", password: "", name: "", speciality: "" })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isRegistering, setIsRegistering] = useState(false)
  const router = useRouter()

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const response = await apiService.adminLogin(adminCredentials.email, adminCredentials.password)
      localStorage.setItem("token", response.token)
      localStorage.setItem("user", JSON.stringify({ ...response.admin, type: "admin" }))
      router.push("/dashboard")
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleAdminRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")

    if (!adminCredentials.name) {
      setError("Name is required")
      setLoading(false)
      return
    }

    try {
      await apiService.adminRegister(
        adminCredentials.email, 
        adminCredentials.password, 
        adminCredentials.name
      )
      setSuccess("Registration successful! You can now log in.")
      setIsRegistering(false)
      setAdminCredentials({ ...adminCredentials, password: "" })
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDoctorLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const response = await apiService.doctorLogin(doctorCredentials.email, doctorCredentials.password)
      localStorage.setItem("token", response.token)
      localStorage.setItem("user", JSON.stringify({ ...response.doctor, type: "doctor" }))
      router.push("/doctor-dashboard")
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDoctorRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")

    if (!doctorCredentials.name) {
      setError("Name is required")
      setLoading(false)
      return
    }

    if (!doctorCredentials.speciality) {
      setError("Speciality is required")
      setLoading(false)
      return
    }

    try {
      await apiService.doctorRegister(
        doctorCredentials.email, 
        doctorCredentials.password, 
        doctorCredentials.name, 
        doctorCredentials.speciality
      )
      setSuccess("Registration successful! You can now log in.")
      setIsRegistering(false)
      setDoctorCredentials({ ...doctorCredentials, password: "" })
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const toggleMode = () => {
    setIsRegistering(!isRegistering)
    setError("")
    setSuccess("")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Activity className="h-12 w-12 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Telemedicine Platform</h1>
          <p className="text-gray-600 mt-2">Connect patients with healthcare professionals</p>
        </div>

        <div className="flex justify-center mb-4">
          <Button variant="outline" onClick={toggleMode} className="flex items-center gap-2">
            {isRegistering ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {isRegistering ? "Switch to Login" : "Switch to Register"}
          </Button>
        </div>

        <Tabs defaultValue="admin" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="admin" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Admin
            </TabsTrigger>
            <TabsTrigger value="doctor" className="flex items-center gap-2">
              <Stethoscope className="h-4 w-4" />
              Doctor
            </TabsTrigger>
          </TabsList>

          <TabsContent value="admin">
            <Card>
              <CardHeader>
                <CardTitle>{isRegistering ? "Admin Registration" : "Admin Login"}</CardTitle>
                <CardDescription>
                  {isRegistering ? "Create a new admin account" : "Access the admin dashboard"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isRegistering ? (
                  <form onSubmit={handleAdminRegister} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="admin-name">Name</Label>
                      <Input
                        id="admin-name"
                        type="text"
                        placeholder="John Doe"
                        value={adminCredentials.name}
                        onChange={(e) => setAdminCredentials({ ...adminCredentials, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="admin-email">Email</Label>
                      <Input
                        id="admin-email"
                        type="email"
                        placeholder="admin@example.com"
                        value={adminCredentials.email}
                        onChange={(e) => setAdminCredentials({ ...adminCredentials, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="admin-password">Password</Label>
                      <Input
                        id="admin-password"
                        type="password"
                        placeholder="••••••••"
                        value={adminCredentials.password}
                        onChange={(e) => setAdminCredentials({ ...adminCredentials, password: e.target.value })}
                        required
                      />
                    </div>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    {success && <p className="text-sm text-green-600">{success}</p>}
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Registering..." : "Register as Admin"}
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleAdminLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="admin-email">Email</Label>
                      <Input
                        id="admin-email"
                        type="email"
                        placeholder="admin@example.com"
                        value={adminCredentials.email}
                        onChange={(e) => setAdminCredentials({ ...adminCredentials, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="admin-password">Password</Label>
                      <Input
                        id="admin-password"
                        type="password"
                        placeholder="••••••••"
                        value={adminCredentials.password}
                        onChange={(e) => setAdminCredentials({ ...adminCredentials, password: e.target.value })}
                        required
                      />
                    </div>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    {success && <p className="text-sm text-green-600">{success}</p>}
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Signing in..." : "Sign In as Admin"}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="doctor">
            <Card>
              <CardHeader>
                <CardTitle>{isRegistering ? "Doctor Registration" : "Doctor Login"}</CardTitle>
                <CardDescription>
                  {isRegistering ? "Create a new doctor account" : "Access your doctor portal"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isRegistering ? (
                  <form onSubmit={handleDoctorRegister} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="doctor-name">Name</Label>
                      <Input
                        id="doctor-name"
                        type="text"
                        placeholder="Dr. Jane Smith"
                        value={doctorCredentials.name}
                        onChange={(e) => setDoctorCredentials({ ...doctorCredentials, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="doctor-speciality">Speciality</Label>
                      <Input
                        id="doctor-speciality"
                        type="text"
                        placeholder="Cardiology"
                        value={doctorCredentials.speciality}
                        onChange={(e) => setDoctorCredentials({ ...doctorCredentials, speciality: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="doctor-email">Email</Label>
                      <Input
                        id="doctor-email"
                        type="email"
                        placeholder="doctor@example.com"
                        value={doctorCredentials.email}
                        onChange={(e) => setDoctorCredentials({ ...doctorCredentials, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="doctor-password">Password</Label>
                      <Input
                        id="doctor-password"
                        type="password"
                        placeholder="••••••••"
                        value={doctorCredentials.password}
                        onChange={(e) => setDoctorCredentials({ ...doctorCredentials, password: e.target.value })}
                        required
                      />
                    </div>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    {success && <p className="text-sm text-green-600">{success}</p>}
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Registering..." : "Register as Doctor"}
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleDoctorLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="doctor-email">Email</Label>
                      <Input
                        id="doctor-email"
                        type="email"
                        placeholder="doctor@example.com"
                        value={doctorCredentials.email}
                        onChange={(e) => setDoctorCredentials({ ...doctorCredentials, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="doctor-password">Password</Label>
                      <Input
                        id="doctor-password"
                        type="password"
                        placeholder="••••••••"
                        value={doctorCredentials.password}
                        onChange={(e) => setDoctorCredentials({ ...doctorCredentials, password: e.target.value })}
                        required
                      />
                    </div>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    {success && <p className="text-sm text-green-600">{success}</p>}
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Signing in..." : "Sign In as Doctor"}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>


      </div>
    </div>
  )
}
