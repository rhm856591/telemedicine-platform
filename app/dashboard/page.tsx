"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { apiService } from "@/lib/api"
import { socketService } from "@/lib/socket"
import { Activity, LogOut, UserCheck, Stethoscope, Building2, Calendar } from "lucide-react"
import { DoctorsList } from "@/components/doctors-list"
import { SessionsList } from "@/components/sessions-list"
import { DeviceMap } from "@/components/device-map"

export default function AdminDashboard() {
  const [user, setUser] = useState<any>(null)
  const [stats, setStats] = useState<any>({})
  const [doctors, setDoctors] = useState([])
  const [sessions, setSessions] = useState([])
  const [devices, setDevices] = useState([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/")
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.type !== "admin") {
      router.push("/")
      return
    }

    setUser(parsedUser)
    loadDashboardData()
    setupSocketListeners()

    return () => {
      socketService.disconnect()
    }
  }, [router])

  const loadDashboardData = async () => {
    try {
      const [statsRes, doctorsRes, sessionsRes, devicesRes] = await Promise.all([
        apiService.getDashboardStats(),
        apiService.getDoctors(),
        apiService.getSessions(),
        apiService.getPharmacyDevices(),
      ])

      setStats(statsRes)
      setDoctors(doctorsRes.doctors)
      setSessions(sessionsRes.sessions)
      setDevices(devicesRes.devices)
    } catch (error) {
      console.error("Failed to load dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  const setupSocketListeners = () => {
    const socket = socketService.connect()

    socket.on("doctorStatusUpdate", (data) => {
      setDoctors((prev) =>
        prev.map((doctor: any) =>
          doctor.id === data.doctorId ? { ...doctor, isOnline: data.isOnline, isAvailable: data.isAvailable } : doctor,
        ),
      )
      loadDashboardData() // Refresh stats
    })

    socket.on("newSession", (session) => {
      setSessions((prev) => [session, ...prev])
      loadDashboardData() // Refresh stats
    })

    socket.on("sessionUpdate", (session) => {
      setSessions((prev) => prev.map((s: any) => (s.id === session.id ? session : s)))
      loadDashboardData() // Refresh stats
    })
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    router.push("/")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Activity className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p>Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Activity className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">Admin Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Online Doctors</CardTitle>
              <UserCheck className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.onlineDoctors || 0}</div>
              <p className="text-xs text-muted-foreground">Currently available</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
              <Stethoscope className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.activeSessions || 0}</div>
              <p className="text-xs text-muted-foreground">In progress</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pharmacy Devices</CardTitle>
              <Building2 className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{stats.totalDevices || 0}</div>
              <p className="text-xs text-muted-foreground">Registered</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Sessions</CardTitle>
              <Calendar className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.todaySessions || 0}</div>
              <p className="text-xs text-muted-foreground">Sessions today</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="doctors">Doctors</TabsTrigger>
            <TabsTrigger value="sessions">Sessions</TabsTrigger>
            <TabsTrigger value="devices">Devices</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DoctorsList doctors={doctors} />
              <SessionsList sessions={sessions.slice(0, 10)} />
            </div>
          </TabsContent>

          <TabsContent value="doctors">
            <DoctorsList doctors={doctors} showAll />
          </TabsContent>

          <TabsContent value="sessions">
            <SessionsList sessions={sessions} showAll />
          </TabsContent>

          <TabsContent value="devices">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DeviceMap devices={devices} />
              <Card>
                <CardHeader>
                  <CardTitle>Device List</CardTitle>
                  <CardDescription>All registered pharmacy devices</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {devices.map((device: any) => (
                      <div key={device.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h4 className="font-medium">{device.name}</h4>
                          <p className="text-sm text-gray-600">{device.address}</p>
                          <p className="text-xs text-gray-500">ID: {device.deviceId}</p>
                        </div>
                        <Badge variant={device.isActive ? "default" : "secondary"}>
                          {device.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
