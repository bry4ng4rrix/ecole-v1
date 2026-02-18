'use client'

import { useMemo, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { studentStorage, gradeStorage, subjectStorage, classStorage, attendanceStorage } from '@/lib/storage'
import { BookOpen, TrendingUp, TrendingDown, Award, Calendar, Clock, BarChart3, Download, Filter } from 'lucide-react'

export default function NotesPage() {
  const { user } = useAuth()
  const [selectedTrimester, setSelectedTrimester] = useState<number | 'all'>('all')
  const [sortBy, setSortBy] = useState<'date' | 'note' | 'subject'>('date')

  const student = useMemo(() => {
    if (!user) return null
    return studentStorage.getByUserId(user.id)
  }, [user])

  const classInfo = useMemo(() => {
    if (!student) return null
    return classStorage.getById(student.classe)
  }, [student])

  const grades = useMemo(() => {
    if (!student) return []
    const allGrades = gradeStorage.getAll().filter(g => g.eleveId === student.id)
    
    // Filter by trimester if selected
    if (selectedTrimester !== 'all') {
      return allGrades.filter(g => g.trimestre === selectedTrimester)
    }
    
    return allGrades
  }, [student, selectedTrimester])

  const gradesBySubject = useMemo(() => {
    const subjects = subjectStorage.getAll()
    const grouped: Record<string, typeof grades> = {}
    
    subjects.forEach(subject => {
      grouped[subject.id] = grades.filter(g => g.matiereId === subject.id)
    })
    
    return grouped
  }, [grades])

  const subjectStats = useMemo(() => {
    const stats: Record<string, { 
      average: number; 
      count: number; 
      best: number; 
      worst: number;
      coefficient: number;
      weightedAverage: number;
      trimesterAverages: Record<number, number>;
      trend: 'up' | 'down' | 'stable';
    }> = {}
    const subjects = subjectStorage.getAll()

    subjects.forEach(subject => {
      const subjectGrades = grades.filter(g => g.matiereId === subject.id)
      if (subjectGrades.length > 0) {
        // Calculate trimester averages
        const trimesterAverages: Record<number, number> = {}
        for (let t = 1; t <= 3; t++) {
          const trimesterGrades = subjectGrades.filter(g => g.trimestre === t)
          if (trimesterGrades.length > 0) {
            trimesterAverages[t] = parseFloat((trimesterGrades.reduce((sum, g) => sum + g.note, 0) / trimesterGrades.length).toFixed(2))
          }
        }

        // Calculate trend
        let trend: 'up' | 'down' | 'stable' = 'stable'
        if (trimesterAverages[1] && trimesterAverages[2]) {
          if (trimesterAverages[2] > trimesterAverages[1] + 1) trend = 'up'
          else if (trimesterAverages[2] < trimesterAverages[1] - 1) trend = 'down'
        }

        const average = parseFloat((subjectGrades.reduce((sum, g) => sum + g.note, 0) / subjectGrades.length).toFixed(2))
        const coefficient = subject.coefficient || 1
        const weightedAverage = average * coefficient

        stats[subject.id] = {
          average,
          count: subjectGrades.length,
          best: Math.max(...subjectGrades.map(g => g.note)),
          worst: Math.min(...subjectGrades.map(g => g.note)),
          coefficient,
          weightedAverage,
          trimesterAverages,
          trend
        }
      }
    })

    return stats
  }, [grades])

  const overallStats = useMemo(() => {
    if (grades.length === 0) {
      return {
        average: 0,
        weightedAverage: 0,
        totalCoefficients: 0,
        bestGrade: 0,
        worstGrade: 20,
        attendanceRate: 0,
        subjectCount: 0
      }
    }

    const average = parseFloat((grades.reduce((sum, g) => sum + g.note, 0) / grades.length).toFixed(2))
    const bestGrade = Math.max(...grades.map(g => g.note))
    const worstGrade = Math.min(...grades.map(g => g.note))

    // Calculate weighted average
    let totalWeightedSum = 0
    let totalCoefficients = 0
    
    Object.entries(subjectStats).forEach(([subjectId, stats]) => {
      totalWeightedSum += stats.weightedAverage
      totalCoefficients += stats.coefficient
    })

    const weightedAverage = totalCoefficients > 0 ? parseFloat((totalWeightedSum / totalCoefficients).toFixed(2)) : 0

    // Calculate attendance rate
    const attendanceRecords = student ? attendanceStorage.getByEleveId(student.id) : []
    const attendanceRate = attendanceRecords.length > 0 
      ? Math.round((attendanceRecords.filter(a => a.present).length / attendanceRecords.length) * 100)
      : 0

    return {
      average,
      weightedAverage,
      totalCoefficients,
      bestGrade,
      worstGrade,
      attendanceRate,
      subjectCount: Object.keys(subjectStats).length
    }
  }, [grades, subjectStats, student])

  const sortedGrades = useMemo(() => {
    const sorted = [...grades]
    const subjects = subjectStorage.getAll()
    
    switch (sortBy) {
      case 'note':
        return sorted.sort((a, b) => b.note - a.note)
      case 'subject':
        return sorted.sort((a, b) => {
          const subjectA = subjects.find(s => s.id === a.matiereId)
          const subjectB = subjects.find(s => s.id === b.matiereId)
          return (subjectA?.nom || '').localeCompare(subjectB?.nom || '')
        })
      case 'date':
      default:
        return sorted.sort((a, b) => new Date(b.id).getTime() - new Date(a.id).getTime())
    }
  }, [grades, sortBy])

  const getGradeColor = (grade: number) => {
    if (grade >= 16) return 'text-green-600 font-bold'
    if (grade >= 14) return 'text-green-500 font-semibold'
    if (grade >= 10) return 'text-yellow-600 font-medium'
    return 'text-red-600 font-semibold'
  }

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-600" />
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-600" />
      default:
        return <div className="h-4 w-4 bg-yellow-500 rounded-full" />
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Mes notes</h1>
          <p className="text-muted-foreground mt-1">
            {classInfo ? `Classe de ${classInfo.nom}` : 'Consultez vos résultats académiques'}
          </p>
        </div>
        <Button variant="outline" className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Télécharger le bulletin
        </Button>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-blue-200 dark:border-blue-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Moyenne générale
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-3xl font-bold ${getGradeColor(overallStats.average)}`}>
              {overallStats.average}/20
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Pondérée: {overallStats.weightedAverage}/20
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Matières
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{overallStats.subjectCount}</p>
            <p className="text-xs text-muted-foreground">Coefficients: {overallStats.totalCoefficients}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Award className="h-4 w-4" />
              Meilleure note
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">{overallStats.bestGrade}/20</p>
            <p className="text-xs text-muted-foreground">Plus bas: {overallStats.worstGrade}/20</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Assiduité
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-3xl font-bold ${
              overallStats.attendanceRate >= 90 ? 'text-green-600' : 
              overallStats.attendanceRate >= 70 ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {overallStats.attendanceRate}%
            </p>
            <p className="text-xs text-muted-foreground">Présence</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <p className="text-sm font-medium mb-2">Filtrer par trimestre</p>
              <div className="flex gap-2">
                <Button
                  variant={selectedTrimester === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTrimester('all')}
                >
                  Tous
                </Button>
                <Button
                  variant={selectedTrimester === 1 ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTrimester(1)}
                >
                  T1
                </Button>
                <Button
                  variant={selectedTrimester === 2 ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTrimester(2)}
                >
                  T2
                </Button>
                <Button
                  variant={selectedTrimester === 3 ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTrimester(3)}
                >
                  T3
                </Button>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium mb-2">Trier par</p>
              <div className="flex gap-2">
                <Button
                  variant={sortBy === 'date' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortBy('date')}
                >
                  Date
                </Button>
                <Button
                  variant={sortBy === 'note' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortBy('note')}
                >
                  Note
                </Button>
                <Button
                  variant={sortBy === 'subject' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortBy('subject')}
                >
                  Matière
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes by Subject */}
      {Object.keys(subjectStats).length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Aucune note disponible pour le moment</p>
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
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-5 w-5" />
                        {subject.nom}
                      </div>
                      <div className="flex items-center gap-2">
                        {getTrendIcon(stats.trend)}
                        <span className="text-sm text-muted-foreground">
                          Coeff: {stats.coefficient}
                        </span>
                      </div>
                    </CardTitle>
                    <CardDescription>
                      Moyenne pondérée: {stats.weightedAverage.toFixed(2)}/20
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Subject Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-xs text-muted-foreground">Moyenne</p>
                        <p className={`text-lg font-bold mt-1 ${getGradeColor(stats.average)}`}>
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
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-xs text-muted-foreground">Tendance</p>
                        <div className="flex items-center justify-center mt-1">
                          {getTrendIcon(stats.trend)}
                        </div>
                      </div>
                    </div>

                    {/* Trimester Breakdown */}
                    {Object.keys(stats.trimesterAverages).length > 0 && (
                      <div>
                        <p className="text-sm font-semibold mb-3">Moyennes par trimestre</p>
                        <div className="grid grid-cols-3 gap-2">
                          {[1, 2, 3].map(trimester => (
                            <div key={trimester} className="p-2 bg-muted rounded text-center">
                              <p className="text-xs text-muted-foreground">T{trimester}</p>
                              <p className={`font-bold ${getGradeColor(stats.trimesterAverages[trimester] || 0)}`}>
                                {stats.trimesterAverages[trimester] ? `${stats.trimesterAverages[trimester]}/20` : '-'}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Individual Grades */}
                    <div>
                      <p className="text-sm font-semibold mb-3 flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" />
                        Détail des notes
                      </p>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {subjectGrades.map(grade => (
                          <div key={grade.id} className="p-3 bg-muted rounded flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <p className="capitalize font-medium">{grade.type}</p>
                                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                                  T{grade.trimestre}
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">
                                {new Date(grade.id).toLocaleDateString('fr-FR')}
                              </p>
                            </div>
                            <span className={`font-bold text-lg ${getGradeColor(grade.note)}`}>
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

      {/* Recent Grades Table */}
      {sortedGrades.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Notes récentes
            </CardTitle>
            <CardDescription>
              {selectedTrimester === 'all' ? 'Toutes les notes' : `Trimestre ${selectedTrimester}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium">Date</th>
                    <th className="text-left py-3 px-4 font-medium">Matière</th>
                    <th className="text-left py-3 px-4 font-medium">Type</th>
                    <th className="text-center py-3 px-4 font-medium">Trimestre</th>
                    <th className="text-center py-3 px-4 font-medium">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedGrades.slice(0, 10).map(grade => {
                    const subject = subjectStorage.getAll().find(s => s.id === grade.matiereId)
                    return (
                      <tr key={grade.id} className="border-b border-border hover:bg-muted/50">
                        <td className="py-3 px-4">
                          {new Date(grade.id).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="py-3 px-4 font-medium">
                          {subject?.nom || 'Inconnue'}
                        </td>
                        <td className="py-3 px-4 capitalize">{grade.type}</td>
                        <td className="py-3 px-4 text-center">T{grade.trimestre}</td>
                        <td className={`py-3 px-4 text-center font-bold ${getGradeColor(grade.note)}`}>
                          {grade.note}/20
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
