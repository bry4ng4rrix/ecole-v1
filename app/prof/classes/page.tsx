'use client'

import { useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { teacherStorage, classStorage, studentStorage, userStorage } from '@/lib/storage'
import { Users, BookOpen } from 'lucide-react'

export default function ClassesPage() {
  const { user } = useAuth()

  const classesData = useMemo(() => {
    if (!user) return []
    const teacher = teacherStorage.getByUserId(user.id)
    if (!teacher) return []
    
    return classStorage.getAll()
      .filter(c => teacher.classes.includes(c.id))
      .map(classe => {
        const students = studentStorage.getAll().filter(s => s.classe === classe.id)
        return { classe, students }
      })
  }, [user])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Mes classes</h2>
        <p className="text-muted-foreground">Gestion de vos élèves et classes</p>
      </div>

      {classesData.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            Aucune classe assignée
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {classesData.map(({ classe, students }) => (
            <Card key={classe.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  {classe.nom}
                </CardTitle>
                <CardDescription>Niveau {classe.niveau}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <span className="text-sm">Nombre d&apos;élèves</span>
                  <span className="font-bold text-lg">{students.length}</span>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-semibold">Élèves inscrits:</p>
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {students.map(student => {
                      const user = userStorage.getById(student.userId)
                      return (
                        <div key={student.id} className="text-sm p-2 rounded bg-muted/50">
                          {user?.prenom} {user?.nom}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
