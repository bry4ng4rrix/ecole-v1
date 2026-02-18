'use client'

import { useAuth } from '@/hooks/useAuth'
import { RoleLayout } from '@/components/layouts/RoleLayout'
import { BarChart3, FileCheck, CreditCard, Clock, FileText } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function BureauLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth()
  const router = useRouter()

  const navItems = [
    {
      label: 'Tableau de bord',
      href: '/bureau/dashboard',
      icon: <BarChart3 className="h-5 w-5" />,
    },
    {
      label: 'Inscriptions',
      href: '/bureau/inscriptions',
      icon: <FileCheck className="h-5 w-5" />,
    },
    {
      label: 'Paiements',
      href: '/bureau/paiements',
      icon: <CreditCard className="h-5 w-5" />,
    },
    {
      label: 'Emploi du temps',
      href: '/bureau/emploi-du-temps',
      icon: <Clock className="h-5 w-5" />,
    },
    {
      label: 'Documents',
      href: '/bureau/documents',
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
      title="Espace Bureau/Secrétariat"
      requiredRole="bureau"
    >
      {children}
    </RoleLayout>
  )
}
