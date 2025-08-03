import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Building2 } from "lucide-react"

interface Device {
  id: string
  deviceId: string
  name: string
  address: string
  latitude: number
  longitude: number
  isActive: boolean
}

interface DeviceMapProps {
  devices: Device[]
}

export function DeviceMap({ devices }: DeviceMapProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Device Activity Map
        </CardTitle>
        <CardDescription>Geographic distribution of pharmacy devices</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Mock map visualization */}
        <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center mb-4">
          <div className="text-center text-gray-500">
            <MapPin className="h-8 w-8 mx-auto mb-2" />
            <p>Interactive Map</p>
            <p className="text-sm">(Mock visualization)</p>
          </div>
        </div>

        {/* Device summary */}
        <div className="space-y-2">
          <h4 className="font-medium flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Device Summary
          </h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex justify-between">
              <span>Total Devices:</span>
              <span className="font-medium">{devices.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Active Devices:</span>
              <span className="font-medium text-green-600">{devices.filter((d) => d.isActive).length}</span>
            </div>
          </div>

          {/* Device locations */}
          <div className="mt-4 space-y-2">
            <h5 className="text-sm font-medium">Locations:</h5>
            {devices.slice(0, 3).map((device) => (
              <div key={device.id} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {device.name}
                </span>
                <Badge variant={device.isActive ? "default" : "secondary"} className="text-xs">
                  {device.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
