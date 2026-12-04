// Central API base — works locally via Vite proxy, uses env var in production
export const API_BASE = import.meta.env.VITE_API_URL || ''
