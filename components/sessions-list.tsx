"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Stethoscope, Clock, MapPin } from "lucide-react"
import { apiService } from "@/lib/api"

interface Session {
  id: string
  status: string
  createdAt: string
  startTime?: string
  endTime?: string
  doctor: { name: string; speciality: string }
  patient: { name: string; phone: string }
  pharmacyDevice: { name: string; address: string }
}

interface SessionsListProps {
  sessions: Session[]
  showAll?: boolean
}

export function SessionsList({ sessions, showAll = false }: SessionsListProps) {
  const displaySessions = showAll ? sessions : sessions.slice(0, 5)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "default"
      case "COMPLETED":
        return "secondary"
      case "PENDING":
        return "outline"
      case "CANCELLED":
        return "destructive"
      default:
        return "outline"
    }
  }

  const handleStartSession = async (sessionId: string) => {
    try {
      await apiService.startSession(sessionId)
      // The socket listener will update the UI
    } catch (error) {
      console.error("Failed to start session:", error)
    }
  }

  const handleCompleteSession = async (sessionId: string) => {
    try {
      await apiService.completeSession(sessionId, "Session completed successfully")
      // The socket listener will update the UI
    } catch (error) {
      console.error("Failed to complete session:", error)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Stethoscope className="h-5 w-5" />
          Sessions
        </CardTitle>
        <CardDescription>{showAll ? "All sessions" : "Recent session activity"}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displaySessions.map((session) => (
            <div key={session.id} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant={getStatusColor(session.status)}>{session.status}</Badge>
                  <span className="text-sm text-gray-500 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(session.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex gap-2">
                  {session.status === "PENDING" && (
                    <Button size="sm" onClick={() => handleStartSession(session.id)}>
                      Start
                    </Button>
                  )}
                  {session.status === "ACTIVE" && (
                    <Button size="sm" variant="outline" onClick={() => handleCompleteSession(session.id)}>
                      Complete
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="font-medium">Doctor</p>
                  <p className="text-gray-600">{session.doctor.name}</p>
                  <p className="text-gray-500">{session.doctor.speciality}</p>
                </div>
                <div>
                  <p className="font-medium">Patient</p>
                  <p className="text-gray-600">{session.patient.name}</p>
                  <p className="text-gray-500">{session.patient.phone}</p>
                </div>
                <div>
                  <p className="font-medium">Location</p>
                  <p className="text-gray-600 flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {session.pharmacyDevice.name}
                  </p>
                  <p className="text-gray-500">{session.pharmacyDevice.address}</p>
                </div>
              </div>
            </div>
          ))}
          {displaySessions.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Stethoscope className="h-8 w-8 mx-auto mb-2" />
              <p>No sessions found</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
