'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileCheck, CreditCard, Users, Calendar, AlertCircle, CheckCircle2, FileText } from 'lucide-react'
import { studentStorage, paymentStorage, userStorage } from '@/lib/storage'
import Link from 'next/link'

export default function BureauDashboard() {
  const stats = useMemo(() => {
    const students = studentStorage.getAll()
    const payments = paymentStorage.getAll()

    return {
      pendingInscriptions: students.filter(s => s.statut === 'en_attente').length,
      totalStudents: students.length,
      unpaidPayments: payments.filter(p => p.statut === 'en_attente').length,
      totalPayments: payments.length,
      totalAmount: payments.reduce((sum, p) => sum + p.montant, 0),
      paidAmount: payments.filter(p => p.statut === 'payé').reduce((sum, p) => sum + p.montant, 0),
    }
  }, [])

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inscriptions en attente</CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.pendingInscriptions}</div>
            <p className="text-xs text-muted-foreground">À valider ou refuser</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paiements en attente</CardTitle>
            <CreditCard className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.unpaidPayments}</div>
            <p className="text-xs text-muted-foreground">À relancer</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Montant collecté</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.paidAmount.toLocaleString('fr-FR')}€</div>
            <p className="text-xs text-muted-foreground">Paiements reçus</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
          <CardDescription>Accédez rapidement aux tâches principales</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link href="/bureau/inscriptions">
              <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
                <FileCheck className="h-6 w-6" />
                <span className="text-xs text-center">Gérer inscriptions</span>
              </Button>
            </Link>
            <Link href="/bureau/paiements">
              <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
                <CreditCard className="h-6 w-6" />
                <span className="text-xs text-center">Gérer paiements</span>
              </Button>
            </Link>
            <Link href="/bureau/emploi-du-temps">
              <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
                <Calendar className="h-6 w-6" />
                <span className="text-xs text-center">Emploi du temps</span>
              </Button>
            </Link>
            <Link href="/bureau/documents">
              <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
                <FileText className="h-6 w-6" />
                <span className="text-xs text-center">Documents</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Résumé financier</CardTitle>
            <CardDescription>Situation des paiements</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <span className="text-sm">Total attendu</span>
              <span className="font-bold">{stats.totalAmount.toLocaleString('fr-FR')}€</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
              <span className="text-sm">Montant reçu</span>
              <span className="font-bold text-green-600 dark:text-green-400">{stats.paidAmount.toLocaleString('fr-FR')}€</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
              <span className="text-sm">En attente</span>
              <span className="font-bold text-red-600 dark:text-red-400">{(stats.totalAmount - stats.paidAmount).toLocaleString('fr-FR')}€</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Résumé des inscriptions</CardTitle>
            <CardDescription>État des dossiers</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <span className="text-sm">Total inscriptions</span>
              <span className="font-bold">{stats.totalStudents}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-950 rounded-lg border border-amber-200 dark:border-amber-800">
              <span className="text-sm">En attente</span>
              <span className="font-bold text-amber-600 dark:text-amber-400">{stats.pendingInscriptions}</span>
            </div>
            <div className="text-xs text-muted-foreground p-3 bg-muted rounded-lg">
              {Math.round((stats.totalStudents - stats.pendingInscriptions) / stats.totalStudents * 100)}% de dossiers traités
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
