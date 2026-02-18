'use client'

import { useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { studentStorage, paymentStorage, userStorage } from '@/lib/storage'
import { CreditCard, AlertCircle, CheckCircle2 } from 'lucide-react'

export default function PaiementsPage() {
  const { user } = useAuth()

  const myChildren = useMemo(() => {
    if (!user) return []
    return studentStorage.getAll().filter(s => s.parentId === user.id)
  }, [user])

  const payments = useMemo(() => {
    return paymentStorage.getAll().filter(p =>
      myChildren.some(c => c.id === p.eleveId)
    )
  }, [myChildren])

  const stats = useMemo(() => {
    return {
      totalDue: payments.reduce((sum, p) => sum + p.montant, 0),
      paid: payments.filter(p => p.statut === 'payé').reduce((sum, p) => sum + p.montant, 0),
      unpaid: payments.filter(p => p.statut === 'en_attente').reduce((sum, p) => sum + p.montant, 0),
    }
  }, [payments])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Suivi des paiements</h2>
        <p className="text-muted-foreground">Consultez le statut de vos paiements</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total dû</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDue.toLocaleString('fr-FR')}€</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-600">Payé</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.paid.toLocaleString('fr-FR')}€</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-600">En attente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.unpaid.toLocaleString('fr-FR')}€</div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Details */}
      <Card>
        <CardHeader>
          <CardTitle>Détail des paiements</CardTitle>
          <CardDescription>Historique de vos versements</CardDescription>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Aucun paiement enregistré</p>
          ) : (
            <div className="space-y-3">
              {payments.map(payment => {
                const student = studentStorage.getById(payment.eleveId)
                const studentUser = student ? userStorage.getById(student.userId) : null
                return (
                  <div key={payment.id} className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-semibold">{studentUser?.prenom} {studentUser?.nom}</p>
                        <p className="text-sm text-muted-foreground mt-1">{payment.description}</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {new Date(payment.date).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="font-bold text-lg">{payment.montant.toLocaleString('fr-FR')}€</p>
                        <div className="flex items-center gap-1 mt-2 justify-end">
                          {payment.statut === 'payé' ? (
                            <>
                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                              <span className="text-xs text-green-600 font-medium">Payé</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="h-4 w-4 text-red-600" />
                              <span className="text-xs text-red-600 font-medium">En attente</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Methods */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Moyens de paiement acceptés</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border border-border rounded-lg">
              <p className="font-semibold text-sm">Virement bancaire</p>
              <p className="text-xs text-muted-foreground mt-2">
                Contactez le secrétariat pour les coordonnées
              </p>
            </div>
            <div className="p-4 border border-border rounded-lg">
              <p className="font-semibold text-sm">Chèque</p>
              <p className="text-xs text-muted-foreground mt-2">
                À l&apos;ordre de l&apos;établissement
              </p>
            </div>
            <div className="p-4 border border-border rounded-lg">
              <p className="font-semibold text-sm">Espèces</p>
              <p className="text-xs text-muted-foreground mt-2">
                Au secrétariat pendant les horaires
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
