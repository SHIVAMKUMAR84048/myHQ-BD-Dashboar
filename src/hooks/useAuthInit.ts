import { useEffect } from 'react'

export const useAuthInit = () => {
  useEffect(() => {
    // Initialize demo account if not already created
    const users = JSON.parse(localStorage.getItem('myhq_users') || '{}')

    if (!users['demo@myhq.in']) {
      users['demo@myhq.in'] = {
        password: 'demo123',
        name: 'Demo User',
      }
      localStorage.setItem('myhq_users', JSON.stringify(users))
    }
  }, [])
}
