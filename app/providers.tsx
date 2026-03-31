'use client'

import { TestContextProvider } from '@/context/TestContext'

export function Providers({ children }: { children: React.ReactNode }) {
  return <TestContextProvider>{children}</TestContextProvider>
}
