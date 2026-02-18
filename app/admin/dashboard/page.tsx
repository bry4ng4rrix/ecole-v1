'use client'

import { useState } from 'react'
import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, BookOpen, DollarSign, FileText, TrendingUp, TrendingDown, Activity, Clock, CheckCircle, AlertCircle, Plus, Download, Settings, BarChart3, MessageSquare, Database, Menu, X, LogOut, Edit2, Trash2 } from 'lucide-react'
import { userStorage, studentStorage, paymentStorage, classStorage, gradeStorage, attendanceStorage } from '@/lib/storage'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('home')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const menuItems = [
    { id: 'home', label: 'Tableau de bord', icon: BarChart3 },
    { id: 'etudiants', label: 'Gestion Étudiants', icon: Users },
    { id: 'academique', label: 'Gestion Académique', icon: BookOpen },
    { id: 'notes', label: 'Notes & Évaluations', icon: FileText },
    { id: 'presence', label: 'Présence & Absences', icon: Clock },
    { id: 'admin', label: 'Gestion Administrative', icon: Database },
    { id: 'communication', label: 'Communication', icon: MessageSquare },
    { id: 'parametres', label: 'Paramètres', icon: Settings }
  ]

  const stats = useMemo(() => {
    const users = userStorage.getAll()
    const students = studentStorage.getAll()
    const payments = paymentStorage.getAll()
    const classes = classStorage.getAll()
    const grades = gradeStorage.getAll()
    const attendance = attendanceStorage.getAll()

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
      totalAmount: payments.reduce((sum, p) => sum + (p.montant || 0), 0),
    }

    // Student status
    const studentStats = {
      total: students.length,
      inscrit: students.filter(s => s.statut === 'inscrit').length,
      pending: students.filter(s => s.statut === 'en_attente').length,
      rejected: students.filter(s => s.statut === 'refusé').length,
    }

    // Attendance rate
    const attendanceRate = attendance.length > 0 
      ? Math.round((attendance.filter(a => a.present).length / attendance.length) * 100)
      : 0

    // Average grade
    const avgGrade = grades.length > 0 
      ? parseFloat((grades.reduce((sum, g) => sum + g.note, 0) / grades.length).toFixed(1))
      : 0

    return {
      totalUsers: users.length,
      totalClasses: classes.length,
      totalStudents: students.length,
      totalRevenue: paymentStats.totalAmount,
      roleCount,
      paymentStats,
      studentStats,
      attendanceRate,
      avgGrade,
      totalGrades: grades.length,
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

  const DashboardOverview = () => (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Tableau de bord</h1>
        <p className="text-muted-foreground mt-1">Bienvenue sur la plateforme de gestion scolaire</p>
      </div>

      {/* Enhanced Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Élèves inscrits" value={stats.totalStudents} change="+5%" icon={Users} trend="up" />
        <StatCard title="Professeurs" value={stats.roleCount.prof} change="+2%" icon={BookOpen} trend="up" />
        <StatCard title="Revenus collectés" value={`${(stats.totalRevenue/1000000).toFixed(1)}M €`} change="+12%" icon={DollarSign} trend="up" />
        <StatCard title="Taux présence" value={`${stats.attendanceRate}%`} change="-2.5%" icon={Clock} trend="down" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Classes Overview */}
        <div className="lg:col-span-2 bg-card rounded-lg border border-border p-6">
          <h2 className="text-xl font-bold mb-4">Distribution par classe</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {['6ème A', '6ème B', '2nde C', '1ère S', 'Term C', 'Term D'].map((cls, i) => (
              <div key={i} className="bg-muted rounded-lg p-4 text-center">
                <p className="font-semibold text-primary">{cls}</p>
                <p className="text-2xl font-bold mt-2">{15 + i * 3}</p>
                <p className="text-xs text-muted-foreground mt-1">élèves</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card rounded-lg border border-border p-6">
          <h2 className="text-xl font-bold mb-4">Actions rapides</h2>
          <div className="space-y-2">
            <button className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 flex items-center gap-2 text-sm font-medium">
              <Plus className="w-4 h-4" /> Nouvel étudiant
            </button>
            <button className="w-full px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 flex items-center gap-2 text-sm font-medium">
              <FileText className="w-4 h-4" /> Générer bulletins
            </button>
            <button className="w-full px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 flex items-center gap-2 text-sm font-medium">
              <Download className="w-4 h-4" /> Exporter rapports
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h2 className="text-xl font-bold mb-4">Activités récentes</h2>
        <div className="space-y-3">
          {[
            { action: '5 bulletins validés', time: 'Il y a 2h', icon: CheckCircle },
            { action: 'Paiement de 5000€ enregistré', time: 'Il y a 4h', icon: DollarSign },
            { action: '3 nouveaux élèves inscrits', time: 'Il y a 1j', icon: Users },
            { action: 'Rapport mensuel généré', time: 'Il y a 2j', icon: FileText }
          ].map((item, i) => {
            const Icon = item.icon
            return (
              <div key={i} className="flex items-center gap-3 p-3 border border-border rounded-lg">
                <Icon className="w-4 h-4 text-primary flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-sm">{item.action}</p>
                  <p className="text-xs text-muted-foreground">{item.time}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )

  const StudentsManagement = () => {
    const [showForm, setShowForm] = useState(false)
    const students = studentStorage.getAll().map(s => {
      const user = userStorage.getById(s.userId)
      return {
        id: s.id,
        matricule: `24-${s.id.slice(-3)}`,
        name: user ? `${user.prenom} ${user.nom}` : 'Inconnu',
        class: classStorage.getById(s.classe)?.nom || 'Non assignée',
        status: s.statut
      }
    })

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Gestion des étudiants</h1>
            <p className="text-muted-foreground mt-1">Inscription, modification et suivi des profils</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 font-medium"
          >
            <Plus className="w-4 h-4" /> Nouvel étudiant
          </button>
        </div>

        {showForm && (
          <div className="bg-card rounded-lg border border-border p-6">
            <h2 className="text-xl font-bold mb-4">Inscription nouvel étudiant</h2>
            <form className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder="Prénom" className="px-4 py-2 rounded-lg bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary" />
                <input type="text" placeholder="Nom" className="px-4 py-2 rounded-lg bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary" />
                <input type="email" placeholder="Email" className="px-4 py-2 rounded-lg bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary" />
                <input type="tel" placeholder="Téléphone" className="px-4 py-2 rounded-lg bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary" />
                <select className="px-4 py-2 rounded-lg bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary">
                  <option>Filière</option>
                  <option>Scientifique</option>
                  <option>Littéraire</option>
                </select>
                <select className="px-4 py-2 rounded-lg bg-muted border border-border focus:outline-none focus:ring-2 focus:ring-primary">
                  <option>Classe</option>
                  <option>6ème</option>
                  <option>5ème</option>
                  <option>4ème</option>
                  <option>3ème</option>
                </select>
              </div>
              <div className="flex gap-3">
                <button type="submit" className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 font-medium">Inscrire</button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 font-medium">Annuler</button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">Matricule</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Nom</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Classe</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Statut</th>
                <th className="px-6 py-3 text-center text-sm font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {students.map(s => (
                <tr key={s.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4 text-sm font-mono">{s.matricule}</td>
                  <td className="px-6 py-4 text-sm font-medium">{s.name}</td>
                  <td className="px-6 py-4 text-sm">{s.class}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      s.status === 'inscrit' ? 'bg-green-500/20 text-green-600' :
                      s.status === 'en_attente' ? 'bg-yellow-500/20 text-yellow-600' :
                      'bg-red-500/20 text-red-600'
                    }`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-center space-x-2">
                    <button className="text-primary hover:underline"><Edit2 className="w-4 h-4 inline" /></button>
                    <button className="text-destructive hover:underline"><Trash2 className="w-4 h-4 inline" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  const AcademicManagement = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion Académique</h1>
        <p className="text-muted-foreground mt-1">Classes, filières, matières et emplois du temps</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Classes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {classStorage.getAll().map(cls => (
                <div key={cls.id} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="font-medium">{cls.nom}</span>
                  <span className="text-sm text-muted-foreground">Niveau {cls.niveau}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Statistiques académiques</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span>Total des notes</span>
                <span className="font-bold">{stats.totalGrades}</span>
              </div>
              <div className="flex justify-between">
                <span>Moyenne générale</span>
                <span className="font-bold">{stats.avgGrade}/20</span>
              </div>
              <div className="flex justify-between">
                <span>Taux de présence</span>
                <span className="font-bold">{stats.attendanceRate}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const GradesManagement = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Notes & Évaluations</h1>
        <p className="text-muted-foreground mt-1">Saisie, calcul et suivi des notes</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Statistiques des notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-center">
                <p className="text-3xl font-bold">{stats.totalGrades}</p>
                <p className="text-sm text-muted-foreground">Notes saisies</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">{stats.avgGrade}/20</p>
                <p className="text-sm text-muted-foreground">Moyenne générale</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Distribution des notes</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={[
                { range: '0-5', count: Math.floor(Math.random() * 10) },
                { range: '6-10', count: Math.floor(Math.random() * 20) },
                { range: '11-15', count: Math.floor(Math.random() * 30) },
                { range: '16-20', count: Math.floor(Math.random() * 25) }
              ]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const AttendanceManagement = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Présence & Absences</h1>
        <p className="text-muted-foreground mt-1">Suivi des présences et absences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Taux de présence global</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-4xl font-bold">{stats.attendanceRate}%</p>
              <p className="text-sm text-muted-foreground">Présence moyenne</p>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Justifications en attente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { student: 'Jean Dupont', date: '2026-01-20', raison: 'Maladie' },
                { student: 'Marie Jean', date: '2026-01-19', raison: 'RDV médical' }
              ].map((item, i) => (
                <div key={i} className="border border-border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold">{item.student}</p>
                      <p className="text-sm text-muted-foreground">{item.date} - {item.raison}</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="px-3 py-1 bg-green-500/20 text-green-600 rounded text-sm font-medium hover:bg-green-500/30">Valider</button>
                      <button className="px-3 py-1 bg-red-500/20 text-red-600 rounded text-sm font-medium hover:bg-red-500/30">Rejeter</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const AdministrativeManagement = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion Administrative</h1>
        <p className="text-muted-foreground mt-1">Paiements, documents et utilisateurs</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Revenus collectés</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{(stats.totalRevenue/1000000).toFixed(1)}M €</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Dettes totales</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-destructive">0.8M €</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Taux recouvrement</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">84.5%</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Documents disponibles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {['Attestations', 'Certificats', 'Cartes étudiantes', 'Bulletins'].map((doc, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <p className="font-medium">{doc}</p>
                <button className="text-primary font-medium hover:underline flex items-center gap-2">
                  <Download className="w-4 h-4" /> Générer
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return <DashboardOverview />
      case 'etudiants': return <StudentsManagement />
      case 'academique': return <AcademicManagement />
      case 'notes': return <GradesManagement />
      case 'presence': return <AttendanceManagement />
      case 'admin': return <AdministrativeManagement />
      default: return <DashboardOverview />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-20">
        <div className="flex justify-between items-center px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 hover:bg-muted rounded-lg"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div>
              <h1 className="text-2xl font-bold text-primary">Plateforme de Gestion Scolaire</h1>
              <p className="text-xs text-muted-foreground">Administration Sécurisée</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-muted rounded-lg">
              <AlertCircle className="w-5 h-5" />
            </button>
            <button className="flex items-center gap-2 px-4 py-2 text-destructive hover:bg-muted rounded-lg">
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`${
          sidebarOpen ? 'w-64' : 'w-0'
        } bg-card border-r border-border overflow-y-auto transition-all duration-300 hidden md:block fixed md:relative h-[calc(100vh-73px)]`}>
          <nav className="p-4 space-y-2">
            {menuItems.map(item => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm font-medium ${
                    activeTab === item.id
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto md:ml-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  )
}

// Helper component for stat cards
function StatCard({ title, value, change, icon: Icon, trend }: {
  title: string
  value: string | number
  change: string
  icon: any
  trend: 'up' | 'down'
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          {trend === 'up' ? (
            <TrendingUp className="h-3 w-3 text-green-600" />
          ) : (
            <TrendingDown className="h-3 w-3 text-red-600" />
          )}
          {change}
        </p>
      </CardContent>
    </Card>
  )
}
