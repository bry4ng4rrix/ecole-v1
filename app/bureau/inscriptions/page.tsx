'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { studentStorage, userStorage, classStorage } from '@/lib/storage'
import { CheckCircle2, XCircle, Clock, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

export default function InscriptionsPage() {
  const [students, setStudents] = useState(studentStorage.getAll())
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const user = userStorage.getById(student.userId)
      const matchesSearch = user
        ? `${user.nom} ${user.prenom} ${user.email}`.toLowerCase().includes(searchTerm.toLowerCase())
        : false
      const matchesStatus = statusFilter === 'all' || student.statut === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [students, searchTerm, statusFilter])

  const handleUpdateStatus = (studentId: string, newStatus: string) => {
    const updated = students.map(s =>
      s.id === studentId ? { ...s, statut: newStatus as any } : s
    )
    setStudents(updated)
    studentStorage.update(studentId, { statut: newStatus as any })
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      inscrit: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      en_attente: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
      refusé: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      inscrit: 'Inscrit',
      en_attente: 'En attente',
      refusé: 'Refusé',
    }
    return labels[status] || status
  }

  const stats = useMemo(() => ({
    total: students.length,
    inscrit: students.filter(s => s.statut === 'inscrit').length,
    pending: students.filter(s => s.statut === 'en_attente').length,
    refused: students.filter(s => s.statut === 'refusé').length,
  }), [students])

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-600">Inscrits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.inscrit}</div>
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
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-600">Refusés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.refused}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Table */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Gestion des inscriptions</CardTitle>
            <CardDescription>Validez ou refusez les demandes d&apos;inscription</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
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
              <option value="en_attente">En attente</option>
              <option value="inscrit">Inscrit</option>
              <option value="refusé">Refusé</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-4">Étudiant</th>
                  <th className="text-left py-2 px-4">Email</th>
                  <th className="text-left py-2 px-4">Classe</th>
                  <th className="text-left py-2 px-4">Date inscription</th>
                  <th className="text-left py-2 px-4">Statut</th>
                  <th className="text-center py-2 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => {
                  const user = userStorage.getById(student.userId)
                  const classe = classStorage.getById(student.classe)
                  return (
                    <tr key={student.id} className="border-b border-border hover:bg-muted/50">
                      <td className="py-3 px-4 font-medium">
                        {user?.prenom} {user?.nom}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground text-xs">{user?.email}</td>
                      <td className="py-3 px-4 text-sm">{classe?.nom}</td>
                      <td className="py-3 px-4 text-muted-foreground text-xs">
                        {new Date(student.dateInscription).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(student.statut)}`}>
                          {getStatusLabel(student.statut)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {student.statut === 'en_attente' && (
                          <div className="flex justify-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUpdateStatus(student.id, 'inscrit')}
                              className="text-green-600 hover:text-green-700"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUpdateStatus(student.id, 'refusé')}
                              className="text-red-600 hover:text-red-700"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                        {student.statut !== 'en_attente' && (
                          <span className="text-muted-foreground text-xs">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {filteredStudents.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              Aucune inscription ne correspond à votre recherche
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
