'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, BookOpen, DollarSign, FileText, TrendingUp, Activity } from 'lucide-react'
import { userStorage, studentStorage, paymentStorage, classStorage } from '@/lib/storage'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

export default function AdminDashboard() {
  const stats = useMemo(() => {
    const users = userStorage.getAll()
    const students = studentStorage.getAll()
    const payments = paymentStorage.getAll()
    const classes = classStorage.getAll()

    // Count by role
    const roleCount = {
      admin: users.filter(u => u.role === 'admin').length,
      bureau: users.filter(u => u.role === 'bureau').length,
      prof: users.filter(u => u.role === 'prof').length,
      parent: users.filter(u => u.role === 'parent').length,
      eleve: users.filter(u => u.role === 'eleve').length,
    }

    // Payment stats
    const paymentStats = {
      total: payments.length,
      paid: payments.filter(p => p.statut === 'payé').length,
      pending: payments.filter(p => p.statut === 'en_attente').length,
      totalAmount: payments.reduce((sum, p) => sum + p.montant, 0),
    }

    // Student status
    const studentStats = {
      total: students.length,
      inscrit: students.filter(s => s.statut === 'inscrit').length,
      pending: students.filter(s => s.statut === 'en_attente').length,
      rejected: students.filter(s => s.statut === 'refusé').length,
    }

    return {
      totalUsers: users.length,
      totalClasses: classes.length,
      totalStudents: students.length,
      totalRevenue: paymentStats.totalAmount,
      roleCount,
      paymentStats,
      studentStats,
    }
  }, [])

  // Data for charts
  const roleData = [
    { name: 'Admin', value: stats.roleCount.admin, fill: '#3b82f6' },
    { name: 'Bureau', value: stats.roleCount.bureau, fill: '#8b5cf6' },
    { name: 'Prof', value: stats.roleCount.prof, fill: '#ec4899' },
    { name: 'Parent', value: stats.roleCount.parent, fill: '#f59e0b' },
    { name: 'Élève', value: stats.roleCount.eleve, fill: '#10b981' },
  ]

  const paymentData = [
    { name: 'Payé', value: stats.paymentStats.paid },
    { name: 'En attente', value: stats.paymentStats.pending },
  ]

  const COLORS = ['#10b981', '#fbbf24']

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Utilisateurs</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">Total des utilisateurs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Classes</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClasses}</div>
            <p className="text-xs text-muted-foreground">Nombre de classes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Élèves</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStudents}</div>
            <p className="text-xs text-muted-foreground">Inscrits: {stats.studentStats.inscrit}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenus</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRevenue.toLocaleString('fr-FR')}€</div>
            <p className="text-xs text-muted-foreground">Paiements reçus</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Users by Role */}
        <Card>
          <CardHeader>
            <CardTitle>Utilisateurs par rôle</CardTitle>
            <CardDescription>Distribution des rôles</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={roleData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {roleData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Payment Status */}
        <Card>
          <CardHeader>
            <CardTitle>État des paiements</CardTitle>
            <CardDescription>Statut des paiements</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={paymentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Statistiques des inscrits</CardTitle>
          <CardDescription>État des inscriptions étudiantes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Inscrits</p>
              <p className="text-2xl font-bold text-green-600">{stats.studentStats.inscrit}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">En attente</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.studentStats.pending}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Refusés</p>
              <p className="text-2xl font-bold text-red-600">{stats.studentStats.rejected}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
