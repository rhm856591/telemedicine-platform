import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { UserCheck, UserX, Clock } from "lucide-react"

interface Doctor {
  id: string
  name: string
  speciality: string
  isOnline: boolean
  isAvailable: boolean
  updatedAt: string
}

interface DoctorsListProps {
  doctors: Doctor[]
  showAll?: boolean
}

export function DoctorsList({ doctors, showAll = false }: DoctorsListProps) {
  const displayDoctors = showAll ? doctors : doctors.slice(0, 5)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCheck className="h-5 w-5" />
          Doctors Status
        </CardTitle>
        <CardDescription>{showAll ? "All registered doctors" : "Recent doctor activity"}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displayDoctors.map((doctor) => (
            <div key={doctor.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <h4 className="font-medium">{doctor.name}</h4>
                <p className="text-sm text-gray-600">{doctor.speciality}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                  <Clock className="h-3 w-3" />
                  Last seen: {new Date(doctor.updatedAt).toLocaleString()}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Badge variant={doctor.isOnline ? "default" : "secondary"}>
                  {doctor.isOnline ? "Online" : "Offline"}
                </Badge>
                {doctor.isOnline && (
                  <Badge variant={doctor.isAvailable ? "default" : "outline"}>
                    {doctor.isAvailable ? "Available" : "Busy"}
                  </Badge>
                )}
              </div>
            </div>
          ))}
          {displayDoctors.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <UserX className="h-8 w-8 mx-auto mb-2" />
              <p>No doctors found</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
