'use client'

import { useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { studentStorage, userStorage, paymentStorage, classStorage } from '@/lib/storage'
import { Users, BookOpen, CreditCard, Calendar } from 'lucide-react'
import Link from 'next/link'

export default function ParentDashboard() {
  const { user } = useAuth()

  const myChildren = useMemo(() => {
    if (!user) return []
    return studentStorage.getAll().filter(s => s.parentId === user.id)
  }, [user])

  const stats = useMemo(() => {
    const payments = paymentStorage.getAll().filter(p =>
      myChildren.some(c => c.id === p.eleveId)
    )
    return {
      children: myChildren.length,
      totalDue: payments.reduce((sum, p) => sum + p.montant, 0),
      unpaid: payments.filter(p => p.statut === 'en_attente').reduce((sum, p) => sum + p.montant, 0),
    }
  }, [myChildren])

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mes enfants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.children}</div>
            <p className="text-xs text-muted-foreground">Inscrits</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Montant à payer</CardTitle>
            <CreditCard className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.unpaid.toLocaleString('fr-FR')}€</div>
            <p className="text-xs text-muted-foreground">En attente</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total dû</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDue.toLocaleString('fr-FR')}€</div>
            <p className="text-xs text-muted-foreground">Scolarité</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Link href="/parent/enfants">
              <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
                <Users className="h-6 w-6" />
                <span className="text-xs text-center">Suivi enfants</span>
              </Button>
            </Link>
            <Link href="/parent/paiements">
              <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
                <CreditCard className="h-6 w-6" />
                <span className="text-xs text-center">Paiements</span>
              </Button>
            </Link>
            <Link href="/parent/documents">
              <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
                <BookOpen className="h-6 w-6" />
                <span className="text-xs text-center">Documents</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Children Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Mes enfants</CardTitle>
          <CardDescription>Suivi de votre famille</CardDescription>
        </CardHeader>
        <CardContent>
          {myChildren.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Aucun enfant assigné à votre compte</p>
          ) : (
            <div className="space-y-4">
              {myChildren.map(child => {
                const user = userStorage.getById(child.userId)
                const classe = classStorage.getById(child.classe)
                return (
                  <div key={child.id} className="p-4 border border-border rounded-lg hover:bg-muted transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{user?.prenom} {user?.nom}</p>
                        <p className="text-sm text-muted-foreground mt-1">{classe?.nom}</p>
                      </div>
                      <div className="text-right">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          child.statut === 'inscrit'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
                        }`}>
                          {child.statut === 'inscrit' ? 'Inscrit' : 'En attente'}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
