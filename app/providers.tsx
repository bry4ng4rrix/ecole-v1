'use client'

import { useEffect, useState } from 'react'
import { initializeData } from '@/lib/init-data'
import { settingsStorage } from '@/lib/storage'

export function Providers({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Initialize data on first load
    initializeData()
    
    // Set dark mode from storage
    const darkMode = settingsStorage.getDarkMode()
    setIsDark(darkMode)
    if (darkMode) {
      document.documentElement.classList.add('dark')
    }
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      document.documentElement.classList.toggle('dark', isDark)
    }
  }, [isDark, mounted])

  if (!mounted) {
    return null
  }

  return (
    <div className={isDark ? 'dark' : ''}>
      {children}
    </div>
  )
}
