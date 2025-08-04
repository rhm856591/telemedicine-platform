"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { apiService } from "@/lib/api"
import { socketService } from "@/lib/socket"
import { Activity, LogOut, Stethoscope, Clock, User, Phone } from "lucide-react"

export default function DoctorDashboard() {
  const [user, setUser] = useState<any>(null)
  const [isAvailable, setIsAvailable] = useState(false)
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()


  // hello it's an test to push on github

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/")
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.type !== "doctor") {
      router.push("/")
      return
    }

    setUser(parsedUser)
    loadDoctorData()
    setupSocketListeners()

    return () => {
      socketService.disconnect()
    }
  }, [router])

  const loadDoctorData = async () => {
    try {
      const sessionsRes = await apiService.getSessions()
      setSessions(sessionsRes.sessions.filter((s: any) => s.doctor.name === user?.name))
    } catch (error) {
      console.error("Failed to load doctor data:", error)
    } finally {
      setLoading(false)
    }
  }

  const setupSocketListeners = () => {
    const socket = socketService.connect()

    socket.on("newSession", (session) => {
      if (session.doctor.name === user?.name) {
        setSessions((prev) => [session, ...prev])
      }
    })

    socket.on("sessionUpdate", (session) => {
      if (session.doctor.name === user?.name) {
        setSessions((prev) => prev.map((s: any) => (s.id === session.id ? session : s)))
      }
    })
  }

  const handleAvailabilityToggle = async (checked: boolean) => {
    try {
      await apiService.toggleDoctorAvailability(checked)
      setIsAvailable(checked)
    } catch (error) {
      console.error("Failed to toggle availability:", error)
    }
  }

  const handleLogout = async () => {
    try {
      await apiService.doctorLogout()
    } catch (error) {
      console.error("Logout error:", error)
    } finally {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      router.push("/")
    }
  }

  const handleStartSession = async (sessionId: string) => {
    try {
      await apiService.startSession(sessionId)
    } catch (error) {
      console.error("Failed to start session:", error)
    }
  }

  const handleCompleteSession = async (sessionId: string) => {
    try {
      await apiService.completeSession(sessionId, "Session completed by doctor")
    } catch (error) {
      console.error("Failed to complete session:", error)
    }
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
              <Stethoscope className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">Doctor Portal</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Dr. {user?.name}</span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Availability Toggle */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Availability Status</CardTitle>
            <CardDescription>Toggle your availability for new consultations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Switch id="availability" checked={isAvailable} onCheckedChange={handleAvailabilityToggle} />
              <Label htmlFor="availability">{isAvailable ? "Available for consultations" : "Not available"}</Label>
              <Badge variant={isAvailable ? "default" : "secondary"}>{isAvailable ? "Available" : "Unavailable"}</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Sessions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Your Sessions
            </CardTitle>
            <CardDescription>Manage your patient consultations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {sessions.map((session: any) => (
                <div key={session.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge
                      variant={
                        session.status === "ACTIVE"
                          ? "default"
                          : session.status === "COMPLETED"
                            ? "secondary"
                            : session.status === "PENDING"
                              ? "outline"
                              : "destructive"
                      }
                    >
                      {session.status}
                    </Badge>
                    <div className="flex gap-2">
                      {session.status === "PENDING" && (
                        <Button size="sm" onClick={() => handleStartSession(session.id)}>
                          Start Consultation
                        </Button>
                      )}
                      {session.status === "ACTIVE" && (
                        <Button size="sm" variant="outline" onClick={() => handleCompleteSession(session.id)}>
                          Complete Session
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-medium flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Patient Information
                      </p>
                      <p className="text-gray-600">{session.patient.name}</p>
                      <p className="text-gray-500 flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {session.patient.phone}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium">Session Details</p>
                      <p className="text-gray-600">Started: {new Date(session.createdAt).toLocaleString()}</p>
                      {session.startTime && (
                        <p className="text-gray-600">Active since: {new Date(session.startTime).toLocaleString()}</p>
                      )}
                      {session.endTime && (
                        <p className="text-gray-600">Completed: {new Date(session.endTime).toLocaleString()}</p>
                      )}
                    </div>
                  </div>

                  <div className="text-sm">
                    <p className="font-medium">Location</p>
                    <p className="text-gray-600">{session.pharmacyDevice.name}</p>
                    <p className="text-gray-500">{session.pharmacyDevice.address}</p>
                  </div>
                </div>
              ))}
              {sessions.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="h-8 w-8 mx-auto mb-2" />
                  <p>No sessions assigned yet</p>
                  <p className="text-sm">Toggle your availability to receive new consultations</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
