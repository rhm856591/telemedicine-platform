import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface DashboardStatsProps {
  stats: {
    onlineDoctors: number
    activeSessions: number
    totalDevices: number
    todaySessions: number
  }
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  const chartData = [
    { name: "Online Doctors", value: stats.onlineDoctors },
    { name: "Active Sessions", value: stats.activeSessions },
    { name: "Total Devices", value: stats.totalDevices },
    { name: "Today Sessions", value: stats.todaySessions },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Platform Statistics</CardTitle>
        <CardDescription>Real-time platform metrics</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
