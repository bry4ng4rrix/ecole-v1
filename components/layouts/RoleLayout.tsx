'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { User } from '@/lib/types'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
}

interface RoleLayoutProps {
  user: User | null
  isLoading: boolean
  onLogout: () => void
  navItems: NavItem[]
  title?: string
  children: React.ReactNode
  requiredRole?: string | string[]
}

export function RoleLayout({
  user,
  isLoading,
  onLogout,
  navItems,
  title,
  children,
  requiredRole,
}: RoleLayoutProps) {
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/')
    }

    if (user && requiredRole) {
      const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
      if (!roles.includes(user.role)) {
        router.push('/')
      }
    }
  }, [user, isLoading, router, requiredRole])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar user={user} onLogout={onLogout} navItems={navItems} />
      
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Header user={user} title={title} />
        
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
