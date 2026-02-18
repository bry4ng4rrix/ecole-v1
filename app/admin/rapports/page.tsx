'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Download, Calendar } from 'lucide-react'

export default function RapportsPage() {
  const data = [
    { mois: 'Jan', revenus: 2400, eleves: 45, paiements: 38 },
    { mois: 'Feb', revenus: 2210, eleves: 47, paiements: 40 },
    { mois: 'Mar', revenus: 2290, eleves: 50, paiements: 45 },
    { mois: 'Apr', revenus: 2000, eleves: 52, paiements: 48 },
    { mois: 'May', revenus: 2181, eleves: 54, paiements: 50 },
    { mois: 'Jun', revenus: 2500, eleves: 56, paiements: 52 },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Rapports et statistiques</h2>
          <p className="text-muted-foreground">Analyse détaillée de l&apos;établissement</p>
        </div>
        <Button>
          <Download className="h-4 w-4 mr-2" />
          Exporter
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Revenus mensuels</CardTitle>
            <CardDescription>Tendance des revenus</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mois" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="revenus" stroke="#3b82f6" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Statistiques étudiantes</CardTitle>
            <CardDescription>Évolution du nombre d&apos;élèves et paiements</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mois" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="eleves" fill="#10b981" />
                <Bar dataKey="paiements" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Résumé annuel</CardTitle>
          <CardDescription>Données consolidées</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Total revenus</p>
              <p className="text-2xl font-bold">14 581€</p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Élèves total</p>
              <p className="text-2xl font-bold">56</p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Taux de paiement</p>
              <p className="text-2xl font-bold">92.9%</p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Moyenne par élève</p>
              <p className="text-2xl font-bold">260€</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
