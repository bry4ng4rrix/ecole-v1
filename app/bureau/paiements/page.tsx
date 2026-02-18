'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { paymentStorage, studentStorage, userStorage } from '@/lib/storage'
import { CheckCircle2, Clock, Search, Plus, Trash2 } from 'lucide-react'

export default function PaiementsPage() {
  const [payments, setPayments] = useState(paymentStorage.getAll())
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [isAddingPayment, setIsAddingPayment] = useState(false)
  const [formData, setFormData] = useState({
    eleveId: '',
    montant: '',
    description: '',
  })

  const students = useMemo(() => studentStorage.getAll(), [])
  const filteredPayments = useMemo(() => {
    return payments.filter(payment => {
      const student = students.find(s => s.id === payment.eleveId)
      const user = student ? userStorage.getById(student.userId) : null
      const matchesSearch = user
        ? `${user.nom} ${user.prenom}`.toLowerCase().includes(searchTerm.toLowerCase())
        : false
      const matchesStatus = statusFilter === 'all' || payment.statut === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [payments, searchTerm, statusFilter, students])

  const stats = useMemo(() => ({
    total: payments.length,
    paid: payments.filter(p => p.statut === 'payé').length,
    pending: payments.filter(p => p.statut === 'en_attente').length,
    totalAmount: payments.reduce((sum, p) => sum + p.montant, 0),
    paidAmount: payments.filter(p => p.statut === 'payé').reduce((sum, p) => sum + p.montant, 0),
  }), [payments])

  const handleAddPayment = () => {
    if (!formData.eleveId || !formData.montant) {
      alert('Veuillez remplir les champs obligatoires')
      return
    }

    const newPayment = {
      id: Math.random().toString(36).substr(2, 9),
      eleveId: formData.eleveId,
      montant: parseFloat(formData.montant),
      date: new Date().toISOString(),
      statut: 'payé' as const,
      description: formData.description || 'Paiement divers',
    }

    const updated = [...payments, newPayment]
    setPayments(updated)
    paymentStorage.add(newPayment)
    setFormData({ eleveId: '', montant: '', description: '' })
    setIsAddingPayment(false)
  }

  const handleDeletePayment = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce paiement?')) {
      const updated = payments.filter(p => p.id !== id)
      setPayments(updated)
      paymentStorage.delete(id)
    }
  }

  const handleMarkAsPaid = (id: string) => {
    const updated = payments.map(p =>
      p.id === id ? { ...p, statut: 'payé' as const } : p
    )
    setPayments(updated)
    paymentStorage.update(id, { statut: 'payé' })
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      payé: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      en_attente: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total attendu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAmount.toLocaleString('fr-FR')}€</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-600">Reçu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.paidAmount.toLocaleString('fr-FR')}€</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Nombre de paiements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-amber-600">En attente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Gestion des paiements</CardTitle>
              <CardDescription>Suivez les paiements des élèves</CardDescription>
            </div>
            <Button onClick={() => setIsAddingPayment(true)} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un paiement
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Form */}
          {isAddingPayment && (
            <div className="p-4 bg-muted rounded-lg space-y-4 border border-border">
              <h3 className="font-semibold">Enregistrer un nouveau paiement</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Élève</label>
                  <select
                    value={formData.eleveId}
                    onChange={(e) => setFormData({ ...formData, eleveId: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground mt-1"
                  >
                    <option value="">Sélectionnez un élève</option>
                    {students.map(s => {
                      const user = userStorage.getById(s.userId)
                      return (
                        <option key={s.id} value={s.id}>
                          {user?.prenom} {user?.nom}
                        </option>
                      )
                    })}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Montant (€)</label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={formData.montant}
                    onChange={(e) => setFormData({ ...formData, montant: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Input
                    placeholder="Ex: Frais de scolarité"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleAddPayment} size="sm">Enregistrer</Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsAddingPayment(false)
                    setFormData({ eleveId: '', montant: '', description: '' })
                  }}
                  size="sm"
                >
                  Annuler
                </Button>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
            >
              <option value="all">Tous les statuts</option>
              <option value="payé">Payé</option>
              <option value="en_attente">En attente</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-4">Élève</th>
                  <th className="text-left py-2 px-4">Montant</th>
                  <th className="text-left py-2 px-4">Date</th>
                  <th className="text-left py-2 px-4">Description</th>
                  <th className="text-left py-2 px-4">Statut</th>
                  <th className="text-center py-2 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => {
                  const student = students.find(s => s.id === payment.eleveId)
                  const user = student ? userStorage.getById(student.userId) : null
                  return (
                    <tr key={payment.id} className="border-b border-border hover:bg-muted/50">
                      <td className="py-3 px-4 font-medium">{user?.prenom} {user?.nom}</td>
                      <td className="py-3 px-4 font-bold">{payment.montant.toLocaleString('fr-FR')}€</td>
                      <td className="py-3 px-4 text-muted-foreground text-xs">
                        {new Date(payment.date).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="py-3 px-4 text-sm">{payment.description}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(payment.statut)}`}>
                          {payment.statut === 'payé' ? 'Payé' : 'En attente'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex justify-center gap-2">
                          {payment.statut === 'en_attente' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMarkAsPaid(payment.id)}
                              className="text-green-600 hover:text-green-700"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeletePayment(payment.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {filteredPayments.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              Aucun paiement ne correspond à votre recherche
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
