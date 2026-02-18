'use client'

import { useMemo, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { teacherStorage, classStorage, studentStorage, userStorage, gradeStorage, subjectStorage, attendanceStorage } from '@/lib/storage'
import { Users, BookOpen, TrendingUp, TrendingDown, Award } from 'lucide-react'

interface StudentData {
  id: string
  nom: string
  prenom: string
  moyenne: number | null
  nombreAbsences: number
  absencesJustifiees: number
  classeId: string
}

export default function ClassesPage() {
  const { user } = useAuth()
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'nom' | 'moyenne' | 'absences'>('nom')
  const [filterBest, setFilterBest] = useState<boolean>(false)

  const classesData = useMemo(() => {
    if (!user) return []
    const teacher = teacherStorage.getByUserId(user.id)
    if (!teacher) return []
    
    return classStorage.getAll()
      .filter(c => teacher.classes.includes(c.id))
  }, [user])

  const teacherSubjects = useMemo(() => {
    if (!user) return []
    const teacher = teacherStorage.getByUserId(user.id)
    if (!teacher) return []
    return subjectStorage.getAll().filter(s => teacher.matieres.includes(s.id))
  }, [user])

  const getStudentsData = useMemo(() => {
    const result: Record<string, StudentData[]> = {}
    
    classesData.forEach(classe => {
      const students = studentStorage.getAll().filter(s => s.classe === classe.id)
      const studentsData: StudentData[] = []
      
      students.forEach(student => {
        const userStudent = userStorage.getById(student.userId)
        if (!userStudent) return
        
        // Get grades for this student in teacher's subjects
        const studentGrades = gradeStorage.getAll().filter(g => 
          g.eleveId === student.id && 
          teacherSubjects.some(s => s.id === g.matiereId)
        )
        
        // Calculate average
        const moyenne = studentGrades.length > 0 
          ? studentGrades.reduce((sum, g) => sum + g.note, 0) / studentGrades.length 
          : null
        
        // Get attendance data
        const attendance = attendanceStorage.getByEleveId(student.id)
        const nombreAbsences = attendance.filter(a => !a.present).length
        const absencesJustifiees = attendance.filter(a => !a.present && a.justifie).length
        
        studentsData.push({
          id: student.id,
          nom: userStudent.nom,
          prenom: userStudent.prenom,
          moyenne,
          nombreAbsences,
          absencesJustifiees,
          classeId: classe.id
        })
      })
      
      result[classe.id] = studentsData
    })
    
    return result
  }, [classesData, teacherSubjects])

  const getFilteredClasses = () => {
    if (selectedCategory === 'all') return classesData
    
    return classesData.filter(classe => {
      switch (selectedCategory) {
        case '6eme':
          return classe.niveau === '6'
        case '5eme':
          return classe.niveau === '5'
        case '4eme':
          return classe.niveau === '4'
        case '3eme':
          return classe.niveau === '3'
        default:
          return true
      }
    })
  }

  const categories = [
    { id: 'all', label: 'Toutes les classes', count: classesData.length },
    { id: '6eme', label: '6ème', count: classesData.filter(c => c.niveau === '6').length },
    { id: '5eme', label: '5ème', count: classesData.filter(c => c.niveau === '5').length },
    { id: '4eme', label: '4ème', count: classesData.filter(c => c.niveau === '4').length },
    { id: '3eme', label: '3ème', count: classesData.filter(c => c.niveau === '3').length },
  ]

  const sortStudents = (students: StudentData[]) => {
    const sorted = [...students]
    
    switch (sortBy) {
      case 'nom':
        return sorted.sort((a, b) => `${a.prenom} ${a.nom}`.localeCompare(`${b.prenom} ${b.nom}`))
      case 'moyenne':
        return sorted.sort((a, b) => {
          if (a.moyenne === null && b.moyenne === null) return 0
          if (a.moyenne === null) return 1
          if (b.moyenne === null) return -1
          return b.moyenne - a.moyenne
        })
      case 'absences':
        return sorted.sort((a, b) => b.nombreAbsences - a.nombreAbsences)
      default:
        return sorted
    }
  }

  const filterBestStudents = (students: StudentData[]) => {
    if (!filterBest) return students
    
    // Filter students with average >= 14 and <= 3 absences
    return students.filter(s => 
      s.moyenne !== null && 
      s.moyenne >= 14 && 
      s.nombreAbsences <= 3
    )
  }

  const formatMoyenne = (moyenne: number | null) => {
    if (moyenne === null) return '-'
    return `${moyenne.toFixed(1)}/20`
  }

  const getMoyenneColor = (moyenne: number | null) => {
    if (moyenne === null) return 'text-muted-foreground'
    if (moyenne >= 16) return 'text-green-600 font-bold'
    if (moyenne >= 14) return 'text-green-500 font-semibold'
    if (moyenne >= 10) return 'text-yellow-600 font-medium'
    return 'text-red-600 font-semibold'
  }

  const getAbsenceColor = (absences: number) => {
    if (absences === 0) return 'text-green-600'
    if (absences <= 3) return 'text-yellow-600'
    return 'text-red-600 font-semibold'
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Gestion des classes</h2>
        <p className="text-muted-foreground">Suivez les performances et l'assiduité de vos élèves</p>
      </div>

      {/* Subject info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Vos matières</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Matière(s) assignée(s): {teacherSubjects.map(s => s.nom).join(', ') || 'Aucune'}
          </p>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filtres et tri</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Category filters */}
          <div>
            <p className="text-sm font-medium mb-2">Filtrer par niveau</p>
            <div className="flex flex-wrap gap-2">
              {categories.map(category => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className="flex items-center gap-2"
                >
                  {category.label}
                  <span className="bg-muted text-muted-foreground px-1.5 py-0.5 rounded text-xs">
                    {category.count}
                  </span>
                </Button>
              ))}
            </div>
          </div>

          {/* Sort and best students filter */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium mb-2">Trier par</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={sortBy === 'nom' ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSortBy('nom')}
                >
                  Nom
                </Button>
                <Button
                  variant={sortBy === 'moyenne' ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSortBy('moyenne')}
                >
                  Moyenne
                </Button>
                <Button
                  variant={sortBy === 'absences' ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSortBy('absences')}
                >
                  Absences
                </Button>
              </div>
            </div>
            
            <div>
              <p className="text-sm font-medium mb-2">Filtrer</p>
              <Button
                variant={filterBest ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterBest(!filterBest)}
                className="flex items-center gap-2"
              >
                <Award className="h-4 w-4" />
                {filterBest ? "Tous les élèves" : "Meilleurs élèves"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Classes tables */}
      {getFilteredClasses().map(classe => {
        const studentsData = getStudentsData[classe.id] || []
        const sortedStudents = sortStudents(studentsData)
        const filteredStudents = filterBestStudents(sortedStudents)
        
        return (
          <Card key={classe.id}>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5" />
                {classe.nom}
              </CardTitle>
              <CardDescription>
                {filterBest ? `${filteredStudents.length} meilleurs élèves` : `${studentsData.length} élèves`} • 
                {teacherSubjects.map(s => s.nom).join(', ')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredStudents.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  {filterBest ? "Aucun élève ne correspond aux critères des meilleurs élèves" : "Aucun élève dans cette classe"}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 font-medium">Élève</th>
                        <th className="text-center py-3 px-4 font-medium">Moyenne</th>
                        <th className="text-center py-3 px-4 font-medium">Absences</th>
                        <th className="text-center py-3 px-4 font-medium">Justifiées</th>
                        <th className="text-center py-3 px-4 font-medium">Taux</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map(student => {
                        const attendanceRate = student.nombreAbsences > 0 
                          ? Math.round((1 - student.absencesJustifiees / student.nombreAbsences) * 100)
                          : 100
                        
                        return (
                          <tr key={student.id} className="border-b border-border hover:bg-muted/50">
                            <td className="py-3 px-4 font-medium">
                              {student.prenom} {student.nom}
                            </td>
                            <td className={`text-center py-3 px-4 ${getMoyenneColor(student.moyenne)}`}>
                              {formatMoyenne(student.moyenne)}
                            </td>
                            <td className={`text-center py-3 px-4 ${getAbsenceColor(student.nombreAbsences)}`}>
                              {student.nombreAbsences}
                            </td>
                            <td className="text-center py-3 px-4">
                              {student.absencesJustifiees}
                            </td>
                            <td className="text-center py-3 px-4">
                              <div className="flex items-center justify-center gap-1">
                                {attendanceRate >= 90 ? (
                                  <TrendingUp className="h-4 w-4 text-green-600" />
                                ) : attendanceRate >= 70 ? (
                                  <TrendingDown className="h-4 w-4 text-yellow-600" />
                                ) : (
                                  <TrendingDown className="h-4 w-4 text-red-600" />
                                )}
                                <span className={`font-medium ${
                                  attendanceRate >= 90 ? 'text-green-600' : 
                                  attendanceRate >= 70 ? 'text-yellow-600' : 'text-red-600'
                                }`}>
                                  {attendanceRate}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
