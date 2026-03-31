'use client'

import { useEffect } from 'react'

export default function TestLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const block = () => window.history.pushState(null, '', window.location.href)
    window.history.pushState(null, '', window.location.href)
    window.addEventListener('popstate', block)

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('popstate', block)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [])

  return <>{children}</>
}
