'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Clock, UserCheck, FileText, Trash2, Edit2, Plus } from 'lucide-react'

export default function HistoriquePage() {
  const activities = [
    { id: 1, type: 'create', message: 'Nouvel utilisateur créé', user: 'Dupont Jean', date: '2024-02-18 14:32', icon: Plus },
    { id: 2, type: 'update', message: 'Utilisateur modifié', user: 'Martin Claire', date: '2024-02-18 13:15', icon: Edit2 },
    { id: 3, type: 'login', message: 'Connexion réussie', user: 'Moreau Sophie', date: '2024-02-18 09:45', icon: UserCheck },
    { id: 4, type: 'delete', message: 'Utilisateur supprimé', user: 'Dupont Jean', date: '2024-02-17 16:20', icon: Trash2 },
    { id: 5, type: 'report', message: 'Rapport généré', user: 'Dupont Jean', date: '2024-02-17 10:30', icon: FileText },
    { id: 6, type: 'create', message: 'Classe créée', user: 'Martin Claire', date: '2024-02-16 15:45', icon: Plus },
  ]

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      create: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      update: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      delete: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      login: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      report: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
    }
    return colors[type] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Historique des actions</h2>
        <p className="text-muted-foreground">Audit trail de toutes les modifications</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activités récentes</CardTitle>
          <CardDescription>Dernières 50 actions du système</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activities.map((activity) => {
              const IconComponent = activity.icon
              return (
                <div key={activity.id} className="flex items-start gap-4 p-4 bg-muted rounded-lg border border-border hover:bg-muted/80 transition-colors">
                  <div className={`p-2 rounded-lg ${getTypeColor(activity.type)}`}>
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{activity.message}</p>
                    <p className="text-sm text-muted-foreground">
                      Par {activity.user} • {activity.date}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Résumé</CardTitle>
          <CardDescription>Statistiques des actions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
              <p className="text-sm text-green-600 dark:text-green-400">Créations</p>
              <p className="text-2xl font-bold text-green-800 dark:text-green-200">2</p>
            </div>
            <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
              <p className="text-sm text-blue-600 dark:text-blue-400">Modifications</p>
              <p className="text-2xl font-bold text-blue-800 dark:text-blue-200">1</p>
            </div>
            <div className="p-4 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
              <p className="text-sm text-red-600 dark:text-red-400">Suppressions</p>
              <p className="text-2xl font-bold text-red-800 dark:text-red-200">1</p>
            </div>
            <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg border border-purple-200 dark:border-purple-800">
              <p className="text-sm text-purple-600 dark:text-purple-400">Connexions</p>
              <p className="text-2xl font-bold text-purple-800 dark:text-purple-200">18</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
