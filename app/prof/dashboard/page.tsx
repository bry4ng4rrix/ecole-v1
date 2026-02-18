'use client'

import { useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { teacherStorage, classStorage, studentStorage, userStorage, gradeStorage } from '@/lib/storage'
import { Users, BookOpen, FileText, MessageSquare } from 'lucide-react'
import Link from 'next/link'

export default function ProfDashboard() {
  const { user } = useAuth()

  const stats = useMemo(() => {
    if (!user) return { classes: 0, students: 0, grades: 0 }

    const teacher = teacherStorage.getByUserId(user.id)
    if (!teacher) return { classes: 0, students: 0, grades: 0 }

    const classes = classStorage.getAll().filter(c => teacher.classes.includes(c.id))
    const students = studentStorage.getAll().filter(s => 
      classes.some(c => c.id === s.classe)
    )
    const grades = gradeStorage.getAll()

    return {
      classes: classes.length,
      students: students.length,
      grades: grades.length,
    }
  }, [user])

  const classes = useMemo(() => {
    if (!user) return []
    const teacher = teacherStorage.getByUserId(user.id)
    if (!teacher) return []
    return classStorage.getAll().filter(c => teacher.classes.includes(c.id))
  }, [user])

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mes classes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.classes}</div>
            <p className="text-xs text-muted-foreground">Classes enseignées</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Élèves</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.students}</div>
            <p className="text-xs text-muted-foreground">Total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notes saisies</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.grades}</div>
            <p className="text-xs text-muted-foreground">Évaluations</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
          <CardDescription>Accédez à vos tâches principales</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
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
          </div>
        </CardContent>
      </Card>

      {/* Classes List */}
      <Card>
        <CardHeader>
          <CardTitle>Mes classes</CardTitle>
          <CardDescription>Classes auxquelles vous enseignez</CardDescription>
        </CardHeader>
        <CardContent>
          {classes.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">Aucune classe assignée</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {classes.map((classe) => {
                const studentsCount = studentStorage.getAll().filter(s => s.classe === classe.id).length
                return (
                  <Link key={classe.id} href={`/prof/classes/${classe.id}`}>
                    <div className="p-4 border border-border rounded-lg hover:bg-muted transition-colors cursor-pointer">
                      <p className="font-semibold">{classe.nom}</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        {studentsCount} élève{studentsCount > 1 ? 's' : ''}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Niveau {classe.niveau}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
