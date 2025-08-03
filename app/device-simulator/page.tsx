"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { apiService } from "@/lib/api"
import { MapPin, Smartphone } from "lucide-react"

export default function DeviceSimulator() {
  const [deviceData, setDeviceData] = useState({
    deviceId: "",
    name: "",
    address: "",
    latitude: "",
    longitude: "",
  })

  const [sessionData, setSessionData] = useState({
    deviceId: "",
    patientName: "",
    patientPhone: "",
    patientAge: "",
    patientGender: "",
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handleRegisterDevice = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage("")

    try {
      await apiService.registerDevice(deviceData)
      setMessage("Device registered successfully!")
      setDeviceData({
        deviceId: "",
        name: "",
        address: "",
        latitude: "",
        longitude: "",
      })
    } catch (error: any) {
      setMessage(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleInitiateSession = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage("")

    try {
      const response = await apiService.initiateSession(sessionData)
      setMessage(`Session initiated successfully! Session ID: ${response.session.id}`)
      setSessionData({
        deviceId: "",
        patientName: "",
        patientPhone: "",
        patientAge: "",
        patientGender: "",
      })
    } catch (error: any) {
      setMessage(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Pharmacy Device Simulator</h1>
          <p className="text-gray-600">Simulate pharmacy device registration and session initiation</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Device Registration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Register Pharmacy Device
              </CardTitle>
              <CardDescription>Register a new pharmacy device with GPS coordinates</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleRegisterDevice} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="deviceId">Device ID</Label>
                  <Input
                    id="deviceId"
                    placeholder="PHARM001"
                    value={deviceData.deviceId}
                    onChange={(e) => setDeviceData({ ...deviceData, deviceId: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deviceName">Pharmacy Name</Label>
                  <Input
                    id="deviceName"
                    placeholder="Downtown Pharmacy"
                    value={deviceData.name}
                    onChange={(e) => setDeviceData({ ...deviceData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    placeholder="123 Main St, Downtown"
                    value={deviceData.address}
                    onChange={(e) => setDeviceData({ ...deviceData, address: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="latitude">Latitude</Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="any"
                      placeholder="40.7128"
                      value={deviceData.latitude}
                      onChange={(e) => setDeviceData({ ...deviceData, latitude: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="longitude">Longitude</Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="any"
                      placeholder="-74.0060"
                      value={deviceData.longitude}
                      onChange={(e) => setDeviceData({ ...deviceData, longitude: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Registering..." : "Register Device"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Session Initiation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                Initiate Consultation Session
              </CardTitle>
              <CardDescription>Start a new patient consultation session</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleInitiateSession} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="sessionDeviceId">Device ID</Label>
                  <Input
                    id="sessionDeviceId"
                    placeholder="PHARM001"
                    value={sessionData.deviceId}
                    onChange={(e) => setSessionData({ ...sessionData, deviceId: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="patientName">Patient Name</Label>
                  <Input
                    id="patientName"
                    placeholder="John Doe"
                    value={sessionData.patientName}
                    onChange={(e) => setSessionData({ ...sessionData, patientName: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="patientPhone">Patient Phone</Label>
                  <Input
                    id="patientPhone"
                    placeholder="+1234567890"
                    value={sessionData.patientPhone}
                    onChange={(e) => setSessionData({ ...sessionData, patientPhone: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="patientAge">Age (Optional)</Label>
                    <Input
                      id="patientAge"
                      type="number"
                      placeholder="30"
                      value={sessionData.patientAge}
                      onChange={(e) => setSessionData({ ...sessionData, patientAge: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="patientGender">Gender (Optional)</Label>
                    <Select
                      value={sessionData.patientGender}
                      onValueChange={(value) => setSessionData({ ...sessionData, patientGender: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Initiating..." : "Start Consultation"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Message Display */}
        {message && (
          <Card className="mt-8">
            <CardContent className="pt-6">
              <p className={`text-center ${message.includes("Error") ? "text-red-600" : "text-green-600"}`}>
                {message}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Sample Data */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Sample Data for Testing</CardTitle>
            <CardDescription>Use these sample values for quick testing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-2">Device Registration:</h4>
                <ul className="text-sm space-y-1 text-gray-600">
                  <li>Device ID: PHARM004</li>
                  <li>Name: Test Pharmacy</li>
                  <li>Address: 999 Test St, Test City</li>
                  <li>Latitude: 40.7580</li>
                  <li>Longitude: -73.9855</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium mb-2">Session Initiation:</h4>
                <ul className="text-sm space-y-1 text-gray-600">
                  <li>Device ID: PHARM001 (or any registered device)</li>
                  <li>Patient Name: Jane Smith</li>
                  <li>Phone: +1987654321</li>
                  <li>Age: 25</li>
                  <li>Gender: Female</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
