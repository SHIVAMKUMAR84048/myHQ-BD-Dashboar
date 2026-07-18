import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface AuthUser {
  email: string
  name: string
  organization: string
}

export interface AuthState {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  signUp: (email: string, password: string, name: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => void
  clearError: () => void
}

const validateMyhqEmail = (email: string): boolean => {
  return email.toLowerCase().endsWith('@myhq.in')
}

const validatePassword = (password: string): boolean => {
  return password.length >= 6
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      signUp: async (email, password, name) => {
        set({ isLoading: true, error: null })

        try {
          // Validate email domain
          if (!validateMyhqEmail(email)) {
            throw new Error('Please use your myHQ organization email (@myhq.in)')
          }

          // Validate password
          if (!validatePassword(password)) {
            throw new Error('Password must be at least 6 characters')
          }

          // Validate name
          if (!name.trim()) {
            throw new Error('Name is required')
          }

          // Simulate API call delay
          await new Promise((resolve) => setTimeout(resolve, 500))

          // Create user object
          const newUser: AuthUser = {
            email: email.toLowerCase(),
            name: name.trim(),
            organization: 'myHQ',
          }

          // Store in localStorage (in production, this would be backend auth)
          const users = JSON.parse(localStorage.getItem('myhq_users') || '{}')
          if (users[email.toLowerCase()]) {
            throw new Error('Email already registered')
          }

          users[email.toLowerCase()] = {
            password, // In production, this would be hashed
            name: name.trim(),
          }

          localStorage.setItem('myhq_users', JSON.stringify(users))

          set({
            user: newUser,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          })
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Sign up failed'
          set({
            isLoading: false,
            error: message,
          })
          throw err
        }
      },

      signIn: async (email, password) => {
        set({ isLoading: true, error: null })

        try {
          // Validate email domain
          if (!validateMyhqEmail(email)) {
            throw new Error('Please use your myHQ organization email (@myhq.in)')
          }

          // Simulate API call delay
          await new Promise((resolve) => setTimeout(resolve, 500))

          // Check credentials
          const users = JSON.parse(localStorage.getItem('myhq_users') || '{}')
          const userRecord = users[email.toLowerCase()]

          if (!userRecord || userRecord.password !== password) {
            throw new Error('Invalid email or password')
          }

          const user: AuthUser = {
            email: email.toLowerCase(),
            name: userRecord.name,
            organization: 'myHQ',
          }

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          })
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Sign in failed'
          set({
            isLoading: false,
            error: message,
          })
          throw err
        }
      },

      signOut: () => {
        set({
          user: null,
          isAuthenticated: false,
          error: null,
        })
      },

      clearError: () => {
        set({ error: null })
      },
    }),
    {
      name: 'myhq-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
