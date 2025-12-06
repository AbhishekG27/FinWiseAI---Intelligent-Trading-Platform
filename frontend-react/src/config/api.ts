// API Configuration
// Change the port here if your backend runs on a different port
const BACKEND_PORT = import.meta.env.VITE_BACKEND_PORT || '8000'
const BACKEND_HOST = import.meta.env.VITE_BACKEND_HOST || 'localhost'

export const API_BASE = `http://${BACKEND_HOST}:${BACKEND_PORT}/api`
export const WS_BASE = `ws://${BACKEND_HOST}:${BACKEND_PORT}/api`

// For easy access in components
export default API_BASE

