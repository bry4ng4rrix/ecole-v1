'use client'

import { useState } from 'react'
import Link from 'next/link'
import { User } from '@/lib/types'
import { Menu, X, BarChart3, Users, FileText, GraduationCap, Home, LogOut, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
}

interface SidebarProps {
  user: User | null
  onLogout: () => void
  navItems: NavItem[]
}

export function Sidebar({ user, onLogout, navItems }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(true)

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      admin: 'Administrateur',
      bureau: 'Bureau/Secrétariat',
      prof: 'Professeur',
      parent: 'Parent',
      eleve: 'Élève',
    }
    return labels[role] || role
  }

  return (
    <>
      {/* Mobile toggle button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 lg:hidden z-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen bg-sidebar text-sidebar-foreground w-64 border-r border-sidebar-border transition-transform duration-300 z-40 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-sidebar-border">
            <h1 className="text-xl font-bold flex items-center gap-2">
              <GraduationCap className="h-6 w-6" />
              <span>GécoEdu</span>
            </h1>
            {user && (
              <p className="text-xs text-sidebar-foreground/70 mt-2 truncate">
                {getRoleLabel(user.role)}
              </p>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-2">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  onClick={() => setIsOpen(false)}
                >
                  <span className="h-5 w-5 mr-2">{item.icon}</span>
                  <span>{item.label}</span>
                </Button>
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-sidebar-border space-y-2">
            {user && (
              <>
                <Link href="/settings">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    onClick={() => setIsOpen(false)}
                  >
                    <Settings className="h-5 w-5 mr-2" />
                    <span>Paramètres</span>
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  onClick={() => {
                    onLogout()
                    setIsOpen(false)
                  }}
                >
                  <LogOut className="h-5 w-5 mr-2" />
                  <span>Déconnexion</span>
                </Button>
              </>
            )}
            {user && (
              <div className="pt-2 border-t border-sidebar-border/50">
                <p className="text-xs text-sidebar-foreground/70 truncate">
                  {user.prenom} {user.nom}
                </p>
                <p className="text-xs text-sidebar-foreground/50 truncate">
                  {user.email}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 lg:hidden z-30"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}
