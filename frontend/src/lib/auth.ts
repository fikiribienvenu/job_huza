export interface StoredUser {
  id: string
  name: string
  email: string
  role: 'superadmin' | 'hr'
  status: string
  company?: string
  avatar?: string
}

export function getStoredUser(): StoredUser | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem('jobhuza_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('jobhuza_token')
}

export function storeAuth(token: string, user: StoredUser) {
  localStorage.setItem('jobhuza_token', token)
  localStorage.setItem('jobhuza_user', JSON.stringify(user))
}

export function clearAuth() {
  localStorage.removeItem('jobhuza_token')
  localStorage.removeItem('jobhuza_user')
}

export function isAuthenticated(): boolean {
  return !!getStoredToken()
}
