import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'

const SocketContext = createContext(null)

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export function SocketProvider({ children }) {
  const socketRef = useRef(null)
  const [connected, setConnected] = useState(false)
  const listenersRef = useRef({})

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] })
    socketRef.current = socket

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))

    socket.on('incidentCreated', (data) => {
      Object.values(listenersRef.current).forEach((fn) => fn('incidentCreated', data))
    })
    socket.on('incidentUpdated', (data) => {
      Object.values(listenersRef.current).forEach((fn) => fn('incidentUpdated', data))
    })
    socket.on('incidentDeleted', (data) => {
      Object.values(listenersRef.current).forEach((fn) => fn('incidentDeleted', data))
    })

    return () => socket.disconnect()
  }, [])

  const subscribe = (id, fn) => {
    listenersRef.current[id] = fn
    return () => delete listenersRef.current[id]
  }

  return (
    <SocketContext.Provider value={{ connected, subscribe }}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)
