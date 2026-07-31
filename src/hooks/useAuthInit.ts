import { useEffect } from 'react'

export const useAuthInit = () => {
  useEffect(() => {
    const existingUsers = JSON.parse(localStorage.getItem('myhq_users') || '{}')

    if (!existingUsers || typeof existingUsers !== 'object') {
      localStorage.setItem('myhq_users', '{}')
    }
  }, [])
}
