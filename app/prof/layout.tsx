'use client'

import { useAuth } from '@/hooks/useAuth'
import { RoleLayout } from '@/components/layouts/RoleLayout'
import { BarChart3, Users, BookOpen, MessageSquare } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function ProfLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth()
  const router = useRouter()

  const navItems = [
    {
      label: 'Tableau de bord',
      href: '/prof/dashboard',
      icon: <BarChart3 className="h-5 w-5" />,
    },
    {
      label: 'Mes classes',
      href: '/prof/classes',
      icon: <Users className="h-5 w-5" />,
    },
    {
      label: 'Saisie de notes',
      href: '/prof/notes',
      icon: <BookOpen className="h-5 w-5" />,
    },
    {
      label: 'Messagerie',
      href: '/prof/messages',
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
      title="Espace Professeur"
      requiredRole="prof"
    >
      {children}
    </RoleLayout>
  )
}
