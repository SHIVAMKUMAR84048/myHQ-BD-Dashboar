import { useEffect } from 'react'

export default function FocusSync({ onFocus }: { onFocus: () => void }) {
  useEffect(() => {
    const handler = () => onFocus()
    window.addEventListener('focus', handler)
    return () => window.removeEventListener('focus', handler)
  }, [onFocus])

  return null
}
