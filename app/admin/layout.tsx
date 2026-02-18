'use client'

import { useAuth } from '@/hooks/useAuth'
import { RoleLayout } from '@/components/layouts/RoleLayout'
import { BarChart3, Users, FileText, Clock } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth()
  const router = useRouter()

  const navItems = [
    {
      label: 'Tableau de bord',
      href: '/admin/dashboard',
      icon: <BarChart3 className="h-5 w-5" />,
    },
    {
      label: 'Utilisateurs',
      href: '/admin/utilisateurs',
      icon: <Users className="h-5 w-5" />,
    },
    {
      label: 'Rapports',
      href: '/admin/rapports',
      icon: <FileText className="h-5 w-5" />,
    },
    {
      label: 'Historique',
      href: '/admin/historique',
      icon: <Clock className="h-5 w-5" />,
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
      title="Espace Administrateur"
      requiredRole="admin"
    >
      {children}
    </RoleLayout>
  )
}
