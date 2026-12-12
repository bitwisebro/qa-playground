export type Role = 'admin' | 'member'

export interface User {
  email: string
  name: string
  password: string
  role: Role
}

/** Printed on the page. Demo accounts are never persisted as registrations. */
export const DEMO_USERS: User[] = [
  {
    email: 'admin@example.com',
    name: 'Ada Admin',
    password: 'admin123',
    role: 'admin',
  },
  {
    email: 'member@example.com',
    name: 'Grace Member',
    password: 'member123',
    role: 'member',
  },
]

export const SESSION_KEY = 'auth-session'
export const USERS_KEY = 'auth-users'
export const ATTEMPTS_KEY = 'auth-attempts'

export const MAX_ATTEMPTS = 3

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function allUsers(registered: User[]): User[] {
  return [...DEMO_USERS, ...registered]
}

export function findUser(registered: User[], email: string): User | undefined {
  const wanted = normaliseEmail(email)
  return allUsers(registered).find((user) => normaliseEmail(user.email) === wanted)
}

export function roleLabel(role: Role): string {
  return role === 'admin' ? 'Administrator' : 'Member'
}
