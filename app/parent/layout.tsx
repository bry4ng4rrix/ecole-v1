'use client'

import { useAuth } from '@/hooks/useAuth'
import { RoleLayout } from '@/components/layouts/RoleLayout'
import { BarChart3, Users, CreditCard, FileText } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth()
  const router = useRouter()

  const navItems = [
    {
      label: 'Tableau de bord',
      href: '/parent/dashboard',
      icon: <BarChart3 className="h-5 w-5" />,
    },
    {
      label: 'Mes enfants',
      href: '/parent/enfants',
      icon: <Users className="h-5 w-5" />,
    },
    {
      label: 'Paiements',
      href: '/parent/paiements',
      icon: <CreditCard className="h-5 w-5" />,
    },
    {
      label: 'Documents',
      href: '/parent/documents',
      icon: <FileText className="h-5 w-5" />,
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
      title="Espace Parent"
      requiredRole="parent"
    >
      {children}
    </RoleLayout>
  )
}
