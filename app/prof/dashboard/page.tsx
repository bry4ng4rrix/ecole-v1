'use client'

import { useState, useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { teacherStorage, classStorage, studentStorage, userStorage, gradeStorage, subjectStorage, attendanceStorage } from '@/lib/storage'
import { 
  Users, BookOpen, FileText, MessageSquare, Clock, CheckCircle, AlertCircle, Calendar, TrendingUp, TrendingDown, BarChart3, Plus, Menu, X, LogOut, Edit2, Trash2, Settings, Database, Download, Bell, Award, Target, Users2, BookMarked, ClipboardList, GraduationCap, UserCheck
} from 'lucide-react'
import Link from 'next/link'

export default function ProfDashboard() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('home')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [selectedClass, setSelectedClass] = useState<string>('')

  const menuItems = [
    { id: 'home', label: 'Tableau de bord', icon: BarChart3 },
    { id: 'classes', label: 'Mes Classes', icon: Users },
    { id: 'notes', label: 'Notes & Évaluations', icon: FileText },
    { id: 'presence', label: 'Présence & Absences', icon: Clock },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'emploi-du-temps', label: 'Emploi du temps', icon: Calendar },
    { id: 'rapports', label: 'Rapports & Stats', icon: Database },
    {id: 'parametres', label: 'Paramètres', icon: Settings }
  ]

  const stats = useMemo(() => {
    if (!user) return { classes: 0, students: 0, grades: 0, attendance: 0, avgGrade: 0 }

    const teacher = teacherStorage.getByUserId(user.id)
    if (!teacher) return { classes: 0, students: 0, grades: 0, attendance: 0, avgGrade: 0 }

    const classes = classStorage.getAll().filter(c => teacher.classes.includes(c.id))
    const students = studentStorage.getAll().filter(s => 
      classes.some(c => c.id === s.classe)
    )
    const teacherSubjects = subjectStorage.getAll().filter(s => teacher.matieres.includes(s.id))
    const grades = gradeStorage.getAll().filter(g => 
      teacherSubjects.some(s => s.id === g.matiereId)
    )
    
    // Calculate attendance rate
    const attendanceRecords = attendanceStorage.getAll().filter(a => 
      students.some(s => s.id === a.eleveId)
    )
    const attendanceRate = attendanceRecords.length > 0 
      ? Math.round((attendanceRecords.filter(a => a.present).length / attendanceRecords.length) * 100)
      : 0

    // Calculate average grade
    const avgGrade = grades.length > 0 
      ? parseFloat((grades.reduce((sum, g) => sum + g.note, 0) / grades.length).toFixed(1))
      : 0

    return {
      classes: classes.length,
      students: students.length,
      grades: grades.length,
      attendance: attendanceRate,
      avgGrade
    }
  }, [user])

  const classes = useMemo(() => {
    if (!user) return []
    const teacher = teacherStorage.getByUserId(user.id)
    if (!teacher) return []
    return classStorage.getAll().filter(c => teacher.classes.includes(c.id))
  }, [user])

  const recentActivities = useMemo(() => {
    if (!user) return []
    
    const teacher = teacherStorage.getByUserId(user.id)
    if (!teacher) return []
    
    const teacherSubjects = subjectStorage.getAll().filter(s => teacher.matieres.includes(s.id))
    const recentGrades = gradeStorage.getAll()
      .filter(g => teacherSubjects.some(s => s.id === g.matiereId))
      .sort((a, b) => new Date(b.id).getTime() - new Date(a.id).getTime())
      .slice(0, 5)

    return recentGrades.map(grade => {
      const student = studentStorage.getById(grade.eleveId)
      const studentUser = student ? userStorage.getById(student.userId) : null
      const subject = teacherSubjects.find(s => s.id === grade.matiereId)
      
      return {
        id: grade.id,
        action: `Note saisie pour ${studentUser?.prenom} ${studentUser?.nom}`,
        details: `${subject?.nom} - ${grade.note}/20 (${grade.type})`,
        time: 'Il y a quelques heures'
      }
    })
  }, [user])

  const tasks = useMemo(() => {
    return [
      { task: 'Valider les bulletins du trimestre', dueDate: 'Demain', priority: 'high' },
      { task: 'Saisir les notes du contrôle final', dueDate: 'Cette semaine', priority: 'medium' },
      { task: 'Mettre à jour l\'emploi du temps', dueDate: 'Semaine prochaine', priority: 'low' }
    ]
  }, [])

  const formatStatValue = (key: string, value: any) => {
    switch (key) {
      case 'attendance':
        return `${value}%`
      case 'avgGrade':
        return `${value}/20`
      default:
        return value.toString()
    }
  }

  const getStatIcon = (key: string) => {
    switch (key) {
      case 'classes':
        return Users
      case 'students':
        return BookOpen
      case 'grades':
        return FileText
      case 'attendance':
        return Clock
      case 'avgGrade':
        return BarChart3
      default:
        return FileText
    }
  }

  const getStatLabel = (key: string) => {
    switch (key) {
      case 'classes':
        return 'Classes'
      case 'students':
        return 'Élèves total'
      case 'grades':
        return 'Notes saisies'
      case 'attendance':
        return 'Taux présence'
      case 'avgGrade':
        return 'Moyenne générale'
      default:
        return 'Statistique'
    }
  }

  const getStatDescription = (key: string) => {
    switch (key) {
      case 'classes':
        return 'Classes enseignées'
      case 'students':
        return 'Total élèves'
      case 'grades':
        return 'Évaluations'
      case 'attendance':
        return 'Présence moyenne'
      case 'avgGrade':
        return 'Notes moyennes'
      default:
        return ''
    }
  }

  const DashboardOverview = () => (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Tableau de bord</h1>
        <p className="text-muted-foreground mt-1">Bienvenue sur votre espace professeur</p>
      </div>

      {/* Enhanced Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Classes" value={stats.classes} change="+2%" icon={Users} trend="up" />
        <StatCard title="Élèves total" value={stats.students} change="+5%" icon={Users2} trend="up" />
        <StatCard title="Notes saisies" value={stats.grades} change="+12%" icon={FileText} trend="up" />
        <StatCard title="Taux présence" value={`${stats.attendance}%`} change="-1.5%" icon={Clock} trend="down" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Classes Overview */}
        <div className="lg:col-span-2 bg-card rounded-lg border border-border p-6">
          <h2 className="text-xl font-bold mb-4">Vue d'ensemble des classes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {classes.map((cls, i) => {
              const studentsCount = studentStorage.getAll().filter(s => s.classe === cls.id).length
              return (
                <div key={cls.id} className="bg-muted rounded-lg p-4">
                  <p className="font-semibold text-primary">{cls.nom}</p>
                  <p className="text-2xl font-bold mt-2">{studentsCount}</p>
                  <p className="text-xs text-muted-foreground mt-1">élèves</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card rounded-lg border border-border p-6">
          <h2 className="text-xl font-bold mb-4">Actions rapides</h2>
          <div className="space-y-2">
            <Link href="/prof/notes">
              <button className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 flex items-center gap-2 text-sm font-medium">
                <Plus className="w-4 h-4" /> Saisir une note
              </button>
            </Link>
            <Link href="/prof/classes">
              <button className="w-full px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 flex items-center gap-2 text-sm font-medium">
                <Users className="w-4 h-4" /> Voir mes classes
              </button>
            </Link>
            <Link href="/prof/messages">
              <button className="w-full px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 flex items-center gap-2 text-sm font-medium">
                <MessageSquare className="w-4 h-4" /> Envoyer un message
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h2 className="text-xl font-bold mb-4">Activités récentes</h2>
        <div className="space-y-3">
          {recentActivities.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">Aucune activité récente</p>
          ) : (
            recentActivities.map((activity, i) => (
              <div key={i} className="flex items-center gap-3 p-3 border border-border rounded-lg">
                <TrendingUp className="w-4 h-4 text-primary shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-sm">{activity.action}</p>
                  <p className="text-xs text-muted-foreground">{activity.details}</p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )

  const ClassesManagement = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Mes Classes</h1>
          <p className="text-muted-foreground mt-1">Gestion de vos classes et élèves</p>
        </div>
        <Link href="/prof/classes">
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 font-medium">
            <Users className="w-4 h-4" /> Voir toutes les classes
          </button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {classes.map((classe) => {
          const studentsCount = studentStorage.getAll().filter(s => s.classe === classe.id).length
          const teacher = user ? teacherStorage.getByUserId(user.id) : null
          const teacherSubjects = subjectStorage.getAll().filter(s => 
            teacher?.matieres.includes(s.id)
          )
          
          return (
            <Card key={classe.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  {classe.nom}
                </CardTitle>
                <CardDescription>
                  {studentsCount} élèves • {teacherSubjects.length} matière(s)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <span className="text-sm">Nombre d'élèves</span>
                  <span className="font-bold text-lg">{studentsCount}</span>
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm font-semibold">Matières enseignées:</p>
                  <div className="flex flex-wrap gap-1">
                    {teacherSubjects.map(subject => (
                      <span key={subject.id} className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">
                        {subject.nom}
                      </span>
                    ))}
                  </div>
                </div>

                <Link href={`/prof/classes`}>
                  <Button variant="outline" className="w-full">
                    Voir les détails
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )

  const GradesManagement = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Notes & Évaluations</h1>
          <p className="text-muted-foreground mt-1">Saisie et suivi des notes</p>
        </div>
        <Link href="/prof/notes">
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 font-medium">
            <Plus className="w-4 h-4" /> Saisir des notes
          </button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Statistiques des notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-center">
                <p className="text-3xl font-bold">{stats.grades}</p>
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
            <CardTitle>Dernières notes saisies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.slice(0, 5).map((activity, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.details}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
                </div>
              ))}
            </div>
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
              <p className="text-4xl font-bold">{stats.attendance}%</p>
              <p className="text-sm text-muted-foreground">Présence moyenne</p>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Présence par classe</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {classes.map((classe) => {
                const studentsCount = studentStorage.getAll().filter(s => s.classe === classe.id).length
                return (
                  <div key={classe.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <UserCheck className="w-4 h-4 text-green-600" />
                      <span className="font-medium">{classe.nom}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-muted-foreground">{studentsCount} élèves</span>
                      <span className="font-bold text-green-600">{85 + Math.floor(Math.random() * 10)}%</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const MessagesManagement = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Messages</h1>
          <p className="text-muted-foreground mt-1">Communication avec élèves et parents</p>
        </div>
        <Link href="/prof/messages">
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 font-medium">
            <Plus className="w-4 h-4" /> Nouveau message
          </button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Messages récents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { from: 'Parent de Jean Dupont', subject: 'Demande de rendez-vous', time: 'Il y a 2h', unread: true },
                { from: 'Marie Martin', subject: 'Question sur les devoirs', time: 'Il y a 5h', unread: false },
                { from: 'Administration', subject: 'Réunion professeurs', time: 'Hier', unread: false }
              ].map((msg, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-3">
                    {msg.unread && <div className="w-2 h-2 bg-blue-500 rounded-full"></div>}
                    <div>
                      <p className="font-medium text-sm">{msg.from}</p>
                      <p className="text-xs text-muted-foreground">{msg.subject}</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">{msg.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <button className="w-full px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 flex items-center gap-2 text-sm font-medium">
                <MessageSquare className="w-4 h-4" /> Envoyer à une classe
              </button>
              <button className="w-full px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 flex items-center gap-2 text-sm font-medium">
                <Users className="w-4 h-4" /> Envoyer aux parents
              </button>
              <button className="w-full px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 flex items-center gap-2 text-sm font-medium">
                <Bell className="w-4 h-4" /> Annonce générale
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const ScheduleManagement = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Emploi du temps</h1>
        <p className="text-muted-foreground mt-1">Gestion de votre planning</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Semaine en cours</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'].map((day, i) => (
              <div key={day} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span className="font-medium">{day}</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  {i === 0 && '8h-10h: Mathématiques (6ème A)'}
                  {i === 1 && '10h-12h: Français (5ème B)'}
                  {i === 2 && '14h-16h: SVT (4ème A)'}
                  {i === 3 && '8h-10h: Physique (3ème B)'}
                  {i === 4 && '14h-16h: Anglais (6ème B)'}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const ReportsManagement = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Rapports & Statistiques</h1>
        <p className="text-muted-foreground mt-1">Analyse et rapports de performance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Performance par classe</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {classes.map((classe) => (
                <div key={classe.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <span className="font-medium">{classe.nom}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Moyenne:</span>
                    <span className="font-bold">{12 + Math.floor(Math.random() * 4)}/20</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rapports disponibles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                'Bulletin trimestriel',
                'Rapport de présence',
                'Statistiques des notes',
                'Performance par matière'
              ].map((report, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <p className="font-medium">{report}</p>
                  <button className="text-primary font-medium hover:underline flex items-center gap-2">
                    <Download className="w-4 h-4" /> Exporter
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return <DashboardOverview />
      case 'classes': return <ClassesManagement />
      case 'notes': return <GradesManagement />
      case 'presence': return <AttendanceManagement />
      case 'messages': return <MessagesManagement />
      case 'emploi-du-temps': return <ScheduleManagement />
      case 'rapports': return <ReportsManagement />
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
              <h1 className="text-2xl font-bold text-primary">Espace Professeur</h1>
              <p className="text-xs text-muted-foreground">Plateforme Pédagogique</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-muted rounded-lg relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full"></span>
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
                  <Icon className="w-4 h-4 shrink-0" />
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
