import { io, type Socket } from "socket.io-client"

class SocketService {
  private socket: Socket | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5

  connect() {
    if (!this.socket) {
      this.socket = io("http://localhost:5000", {
        transports: ["websocket", "polling"],
        timeout: 20000,
        forceNew: true,
      })

      this.socket.on("connect", () => {
        console.log("Socket connected:", this.socket?.id)
        this.reconnectAttempts = 0
      })

      this.socket.on("disconnect", (reason) => {
        console.log("Socket disconnected:", reason)
      })

      this.socket.on("connect_error", (error) => {
        console.error("Socket connection error:", error)
        this.reconnectAttempts++

        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          console.error("Max reconnection attempts reached")
          this.disconnect()
        }
      })
    }
    return this.socket
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
      this.reconnectAttempts = 0
    }
  }

  getSocket() {
    return this.socket
  }

  isConnected() {
    return this.socket?.connected || false
  }
}

export const socketService = new SocketService()
