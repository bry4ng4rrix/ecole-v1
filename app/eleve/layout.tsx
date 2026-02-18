'use client'

import { useAuth } from '@/hooks/useAuth'
import { RoleLayout } from '@/components/layouts/RoleLayout'
import { BarChart3, BookOpen, FileText, MessageSquare } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function EleveLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth()
  const router = useRouter()

  const navItems = [
    {
      label: 'Tableau de bord',
      href: '/eleve/dashboard',
      icon: <BarChart3 className="h-5 w-5" />,
    },
    {
      label: 'Mes notes',
      href: '/eleve/notes',
      icon: <BookOpen className="h-5 w-5" />,
    },
    {
      label: 'Documents',
      href: '/eleve/documents',
      icon: <FileText className="h-5 w-5" />,
    },
    {
      label: 'Messages',
      href: '/eleve/messages',
      icon: <MessageSquare className="h-5 w-5" />,
    },
  ]

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  return (
    <RoleLayout
      user={user}
      isLoading={isLoading}
      onLogout={handleLogout}
      navItems={navItems}
      title="Espace Élève"
      requiredRole="eleve"
    >
      {children}
    </RoleLayout>
  )
}
