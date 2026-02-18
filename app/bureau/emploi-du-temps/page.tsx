'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

export default function EmploiDuTempsPage() {
  const schedule = [
    { jour: 'Lundi', heures: '08:00-12:00, 13:00-16:30' },
    { jour: 'Mardi', heures: '08:00-12:00, 13:00-16:30' },
    { jour: 'Mercredi', heures: '08:00-12:00' },
    { jour: 'Jeudi', heures: '08:00-12:00, 13:00-16:30' },
    { jour: 'Vendredi', heures: '08:00-12:00, 13:00-16:30' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Emploi du temps</h2>
          <p className="text-muted-foreground">Gérez le calendrier scolaire</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Ajouter un créneau
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Current Schedule */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Planning hebdomadaire</CardTitle>
              <CardDescription>Semaine actuelle</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {schedule.map((item, i) => (
                  <div key={i} className="p-4 border border-border rounded-lg">
                    <p className="font-semibold mb-2">{item.jour}</p>
                    <p className="text-sm text-muted-foreground">{item.heures}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Heures totales</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">36.5h</p>
              <p className="text-xs text-muted-foreground">Par semaine</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Jours d&apos;école</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">5</p>
              <p className="text-xs text-muted-foreground">Jours par semaine</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Pause déjeuner</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-bold">13:00-13:00</p>
              <p className="text-xs text-muted-foreground">Chaque jour</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Holidays */}
      <Card>
        <CardHeader>
          <CardTitle>Vacances scolaires</CardTitle>
          <CardDescription>Périodes de fermeture</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { name: 'Vacances Toussaint', dates: '23 Oct - 3 Nov 2024' },
              { name: 'Vacances Noël', dates: '16 Dec 2024 - 6 Jan 2025' },
              { name: 'Vacances Février', dates: '10 - 24 Feb 2025' },
            ].map((holiday, i) => (
              <div key={i} className="p-4 bg-muted rounded-lg border border-border">
                <p className="font-semibold text-sm">{holiday.name}</p>
                <p className="text-xs text-muted-foreground mt-2">{holiday.dates}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
