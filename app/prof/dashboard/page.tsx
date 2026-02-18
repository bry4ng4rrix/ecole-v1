'use client'

import { useMemo, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { teacherStorage, classStorage, studentStorage, userStorage, gradeStorage, subjectStorage, attendanceStorage } from '@/lib/storage'
import { Users, BookOpen, FileText, MessageSquare, Clock, CheckCircle, AlertCircle, Calendar, TrendingUp, BarChart3, Plus } from 'lucide-react'
import Link from 'next/link'

export default function ProfDashboard() {
  const { user } = useAuth()
  const [selectedClass, setSelectedClass] = useState<string>('')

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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Tableau de bord</h1>
        <p className="text-muted-foreground mt-1">Vue d'ensemble de vos classes et tâches</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(stats).map(([key, value]) => {
          const Icon = getStatIcon(key)
          return (
            <Card key={key}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{getStatLabel(key)}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatStatValue(key, value)}</div>
                <p className="text-xs text-muted-foreground">{getStatDescription(key)}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tasks & Reminders */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Tâches à accomplir
            </CardTitle>
            <CardDescription>Vos tâches prioritaires</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tasks.map((task, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                  <AlertCircle className={`w-5 h-5 shrink-0 mt-0.5 ${
                    task.priority === 'high' ? 'text-destructive' : 
                    task.priority === 'medium' ? 'text-orange-500' : 'text-blue-500'
                  }`} />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{task.task}</p>
                    <p className="text-xs text-muted-foreground">{task.dueDate}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Activités récentes
            </CardTitle>
            <CardDescription>Vos dernières actions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">Aucune activité récente</p>
              ) : (
                recentActivities.map((activity, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                    <TrendingUp className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.details}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Classes Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Mes classes
          </CardTitle>
          <CardDescription>Classes auxquelles vous enseignez</CardDescription>
        </CardHeader>
        <CardContent>
          {classes.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">Aucune classe assignée</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {classes.map((classe) => {
                const studentsCount = studentStorage.getAll().filter(s => s.classe === classe.id).length
                const teacher = user ? teacherStorage.getByUserId(user.id) : null
                const teacherSubjects = subjectStorage.getAll().filter(s => 
                  teacher?.matieres.includes(s.id)
                )
                
                return (
                  <Link key={classe.id} href={`/prof/classes`}>
                    <div className="p-6 border border-border rounded-lg hover:bg-muted transition-colors cursor-pointer">
                      <h3 className="text-lg font-bold mb-4">{classe.nom}</h3>
                      <div className="space-y-3 mb-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Nombre d'élèves</p>
                          <p className="text-2xl font-bold">{studentsCount}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Matières</p>
                          <p className="text-sm font-medium">{teacherSubjects.map(s => s.nom).join(', ')}</p>
                        </div>
                      </div>
                      <Button variant="outline" className="w-full">
                        Voir les détails
                      </Button>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
          <CardDescription>Accédez rapidement à vos tâches principales</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link href="/prof/classes">
              <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
                <Users className="h-6 w-6" />
                <span className="text-xs text-center">Mes classes</span>
              </Button>
            </Link>
            <Link href="/prof/notes">
              <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
                <BookOpen className="h-6 w-6" />
                <span className="text-xs text-center">Saisir notes</span>
              </Button>
            </Link>
            <Link href="/prof/messages">
              <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
                <MessageSquare className="h-6 w-6" />
                <span className="text-xs text-center">Messages</span>
              </Button>
            </Link>
            <Link href="/prof/emploi-du-temps">
              <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
                <Calendar className="h-6 w-6" />
                <span className="text-xs text-center">Emploi du temps</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
