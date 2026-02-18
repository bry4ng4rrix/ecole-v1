'use client'

import { User } from '@/lib/types'
import { Bell, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { settingsStorage } from '@/lib/storage'
import { useState, useEffect } from 'react'

interface HeaderProps {
  user: User | null
  title?: string
}

export function Header({ user, title }: HeaderProps) {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'))
  }, [])

  const toggleDarkMode = () => {
    const newDarkMode = !isDark
    setIsDark(newDarkMode)
    settingsStorage.setDarkMode(newDarkMode)
    
    if (newDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  return (
    <header className="bg-card text-foreground border-b border-border h-16 sticky top-0 z-20 flex items-center justify-between px-6">
      <div className="flex-1">
        {title && <h2 className="text-lg font-semibold">{title}</h2>}
      </div>

      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleDarkMode}
          title={isDark ? 'Mode clair' : 'Mode sombre'}
        >
          {isDark ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </Button>

        <Button variant="ghost" size="icon" title="Notifications">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full" />
        </Button>

        {user && (
          <div className="flex items-center gap-3 pl-4 border-l border-border">
            <div className="text-right text-sm">
              <p className="font-medium">{user.prenom} {user.nom}</p>
              <p className="text-xs text-muted-foreground">{user.role}</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
              {user.prenom[0]}{user.nom[0]}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
