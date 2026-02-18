'use client'

import { useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { studentStorage, gradeStorage, subjectStorage } from '@/lib/storage'
import { BookOpen, TrendingUp } from 'lucide-react'

export default function NotesPage() {
  const { user } = useAuth()

  const student = useMemo(() => {
    if (!user) return null
    return studentStorage.getByUserId(user.id)
  }, [user])

  const grades = useMemo(() => {
    if (!student) return []
    return gradeStorage.getAll().filter(g => g.eleveId === student.id)
  }, [student])

  const gradesBySubject = useMemo(() => {
    const subjects = subjectStorage.getAll()
    const grouped: Record<string, typeof grades> = {}
    
    subjects.forEach(subject => {
      grouped[subject.id] = grades.filter(g => g.matiereId === subject.id)
    })
    
    return grouped
  }, [grades])

  const subjectStats = useMemo(() => {
    const stats: Record<string, { average: number; count: number; best: number; worst: number }> = {}
    const subjects = subjectStorage.getAll()

    subjects.forEach(subject => {
      const subjectGrades = grades.filter(g => g.matiereId === subject.id)
      if (subjectGrades.length > 0) {
        stats[subject.id] = {
          average: parseFloat((subjectGrades.reduce((sum, g) => sum + g.note, 0) / subjectGrades.length).toFixed(2)),
          count: subjectGrades.length,
          best: Math.max(...subjectGrades.map(g => g.note)),
          worst: Math.min(...subjectGrades.map(g => g.note)),
        }
      }
    })

    return stats
  }, [grades])

  const overallAverage = useMemo(() => {
    if (grades.length === 0) return 'N/A'
    return (grades.reduce((sum, g) => sum + g.note, 0) / grades.length).toFixed(2)
  }, [grades])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Mes notes</h2>
        <p className="text-muted-foreground">Consultez vos résultats académiques</p>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-blue-200 dark:border-blue-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Moyenne générale</CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-3xl font-bold ${
              overallAverage !== 'N/A' && parseFloat(overallAverage as string) >= 10
                ? 'text-green-600'
                : overallAverage !== 'N/A' ? 'text-red-600' : ''
            }`}>
              {overallAverage !== 'N/A' ? `${overallAverage}/20` : 'N/A'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Matières évaluées</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{Object.keys(subjectStats).length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{grades.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Notes by Subject */}
      {Object.keys(subjectStats).length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            Aucune note disponible pour le moment
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {subjectStorage.getAll()
            .filter(subject => subjectStats[subject.id])
            .map(subject => {
              const stats = subjectStats[subject.id]
              const subjectGrades = gradesBySubject[subject.id] || []

              return (
                <Card key={subject.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      {subject.nom}
                    </CardTitle>
                    <CardDescription>Coefficient: {subject.coefficient}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Subject Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-xs text-muted-foreground">Moyenne</p>
                        <p className={`text-lg font-bold mt-1 ${
                          stats.average >= 10 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {stats.average}/20
                        </p>
                      </div>
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-xs text-muted-foreground">Meilleure</p>
                        <p className="text-lg font-bold mt-1 text-green-600">{stats.best}/20</p>
                      </div>
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-xs text-muted-foreground">Moins bonne</p>
                        <p className="text-lg font-bold mt-1 text-red-600">{stats.worst}/20</p>
                      </div>
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-xs text-muted-foreground">Notes</p>
                        <p className="text-lg font-bold mt-1">{stats.count}</p>
                      </div>
                    </div>

                    {/* Individual Grades */}
                    <div>
                      <p className="text-sm font-semibold mb-3 flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" />
                        Détail des notes
                      </p>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {subjectGrades.map(grade => (
                          <div key={grade.id} className="p-2 bg-muted rounded flex items-center justify-between text-sm">
                            <div>
                              <p className="capitalize font-medium">{grade.type}</p>
                              <p className="text-xs text-muted-foreground">
                                Trimestre {grade.trimestre}
                              </p>
                            </div>
                            <span className={`font-bold text-base ${
                              grade.note >= 10 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {grade.note}/20
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
        </div>
      )}
    </div>
  )
}
