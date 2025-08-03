const API_BASE_URL = "http://localhost:5000/api"

class ApiService {
  private getAuthHeaders() {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
    return {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    }
  }

  async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`
    const config = {
      headers: this.getAuthHeaders(),
      ...options,
    }

    try {
      const response = await fetch(url, config)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Network error" }))
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
      }

      return response.json()
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error)
      throw error
    }
  }

  // Auth methods
  async adminRegister(email: string, password: string, name: string) {
    return this.request("/admin/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    })
  }

  async adminLogin(email: string, password: string) {
    return this.request("/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })
  }

  async doctorRegister(email: string, password: string, name: string, speciality: string) {
    return this.request("/doctor/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name, speciality }),
    })
  }

  async doctorLogin(email: string, password: string) {
    return this.request("/doctor/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })
  }

  async doctorLogout() {
    return this.request("/doctor/logout", { method: "POST" })
  }

  async toggleDoctorAvailability(isAvailable: boolean) {
    return this.request("/doctor/toggle-availability", {
      method: "POST",
      body: JSON.stringify({ isAvailable }),
    })
  }

  // Dashboard methods
  async getDashboardStats() {
    return this.request("/dashboard/stats")
  }

  async getDoctors() {
    return this.request("/dashboard/doctors")
  }

  async getSessions() {
    return this.request("/dashboard/sessions")
  }

  async getPharmacyDevices() {
    return this.request("/pharmacy-devices")
  }

  // Session methods
  async initiateSession(data: any) {
    return this.request("/session/initiate", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async startSession(sessionId: string) {
    return this.request(`/session/${sessionId}/start`, { method: "POST" })
  }

  async completeSession(sessionId: string, notes: string) {
    return this.request(`/session/${sessionId}/complete`, {
      method: "POST",
      body: JSON.stringify({ notes }),
    })
  }

  // Device registration
  async registerDevice(data: any) {
    return this.request("/pharmacy-device/register", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // Health check
  async healthCheck() {
    return this.request("/health")
  }
}

export const apiService = new ApiService()
