'use client'

import { useState, useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { teacherStorage, classStorage, studentStorage, userStorage, gradeStorage, subjectStorage } from '@/lib/storage'
import { Plus, Trash2 } from 'lucide-react'

interface StudentGrades {
  eleveId: string
  eleveNom: string
  t1: number | null
  t2: number | null
  t3: number | null
  moyenne: number | null
}

export default function NotesPage() {
  const { user } = useAuth()
  const [grades, setGrades] = useState(gradeStorage.getAll())
  const [selectedClass, setSelectedClass] = useState<string>('')
  const [selectedTrimester, setSelectedTrimester] = useState<string>('1')
  const [newGradeForm, setNewGradeForm] = useState({
    eleveId: '',
    note: '',
    type: 'controle',
  })

  const classes = useMemo(() => {
    if (!user) return []
    const teacher = teacherStorage.getByUserId(user.id)
    if (!teacher) return []
    return classStorage.getAll().filter(c => teacher.classes.includes(c.id))
  }, [user])

  const students = useMemo(() => {
    if (!selectedClass) return []
    return studentStorage.getAll().filter(s => s.classe === selectedClass)
  }, [selectedClass])

  const teacherSubjects = useMemo(() => {
    if (!user) return []
    const teacher = teacherStorage.getByUserId(user.id)
    if (!teacher) return []
    return subjectStorage.getAll().filter(s => teacher.matieres.includes(s.id))
  }, [user])

  // Calculate grades by class and trimester
  const getGradesByClassAndTrimester = useMemo(() => {
    const result: Record<string, StudentGrades[]> = {}
    
    classes.forEach(classObj => {
      const classStudents = studentStorage.getAll().filter(s => s.classe === classObj.id)
      const studentGrades: StudentGrades[] = []
      
      classStudents.forEach(student => {
        const studentUser = userStorage.getById(student.userId)
        const studentGradesData = grades.filter(g => 
          g.eleveId === student.id && 
          teacherSubjects.some(s => s.id === g.matiereId)
        )
        
        const t1Grades = studentGradesData.filter(g => g.trimestre === 1)
        const t2Grades = studentGradesData.filter(g => g.trimestre === 2)
        const t3Grades = studentGradesData.filter(g => g.trimestre === 3)
        
        const calculateAverage = (gradesArray: any[]) => {
          if (gradesArray.length === 0) return null
          return (gradesArray.reduce((sum, g) => sum + g.note, 0) / gradesArray.length)
        }
        
        const t1Avg = calculateAverage(t1Grades)
        const t2Avg = calculateAverage(t2Grades)
        const t3Avg = calculateAverage(t3Grades)
        
        const allValidGrades = [t1Avg, t2Avg, t3Avg].filter(n => n !== null) as number[]
        const moyenne = allValidGrades.length > 0 
          ? allValidGrades.reduce((sum, n) => sum + n, 0) / allValidGrades.length 
          : null
        
        studentGrades.push({
          eleveId: student.id,
          eleveNom: `${studentUser?.prenom} ${studentUser?.nom}`,
          t1: t1Avg,
          t2: t2Avg,
          t3: t3Avg,
          moyenne
        })
      })
      
      result[classObj.id] = studentGrades.sort((a, b) => a.eleveNom.localeCompare(b.eleveNom))
    })
    
    return result
  }, [classes, grades, teacherSubjects])

  const filteredGrades = useMemo(() => {
    return grades.filter(g => {
      const studentObj = studentStorage.getById(g.eleveId)
      const isInSelectedClass = selectedClass ? studentObj?.classe === selectedClass : true
      const isTeacherSubject = teacherSubjects.some(s => s.id === g.matiereId)
      return isInSelectedClass && isTeacherSubject
    })
  }, [grades, selectedClass, teacherSubjects])

  const handleAddGrade = () => {
    if (!newGradeForm.eleveId || !newGradeForm.note) {
      alert('Veuillez remplir tous les champs')
      return
    }

    if (teacherSubjects.length === 0) {
      alert('Aucune matière assignée à ce professeur')
      return
    }

    // Use the first (or only) subject of the teacher
    if (!user) {
      alert('Utilisateur non connecté')
      return
    }
    const teacher = teacherStorage.getByUserId(user.id)
    const matiereId = teacher?.matieres[0]

    if (!matiereId) {
      alert('Aucune matière assignée à ce professeur')
      return
    }

    const grade = {
      id: Math.random().toString(36).substr(2, 9),
      eleveId: newGradeForm.eleveId,
      matiereId,
      trimestre: parseInt(selectedTrimester) as 1 | 2 | 3,
      note: parseFloat(newGradeForm.note),
      type: newGradeForm.type as any,
    }

    const updated = [...grades, grade]
    setGrades(updated)
    gradeStorage.add(grade)
    setNewGradeForm({ eleveId: '', note: '', type: 'controle' })
  }

  const handleDeleteGrade = (id: string) => {
    const updated = grades.filter(g => g.id !== id)
    setGrades(updated)
    gradeStorage.delete(id)
  }

  const formatNote = (note: number | null) => {
    if (note === null) return '-'
    return `${note.toFixed(1)}/20`
  }

  const getNoteColor = (note: number | null) => {
    if (note === null) return 'text-muted-foreground'
    if (note >= 10) return 'text-green-600 font-semibold'
    return 'text-red-600 font-semibold'
  }

  // Filter classes by category
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  
  const getFilteredClasses = () => {
    if (selectedCategory === 'all') return classes
    
    return classes.filter(classObj => {
      switch (selectedCategory) {
        case '6eme':
          return classObj.niveau === '6'
        case '5eme':
          return classObj.niveau === '5'
        case '4eme':
          return classObj.niveau === '4'
        case '3eme':
          return classObj.niveau === '3'
        default:
          return true
      }
    })
  }

  const categories = [
    { id: 'all', label: 'Toutes les classes', count: classes.length },
    { id: '6eme', label: '6ème', count: classes.filter(c => c.niveau === '6').length },
    { id: '5eme', label: '5ème', count: classes.filter(c => c.niveau === '5').length },
    { id: '4eme', label: '4ème', count: classes.filter(c => c.niveau === '4').length },
    { id: '3eme', label: '3ème', count: classes.filter(c => c.niveau === '3').length },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Suivi des notes</h2>
        <p className="text-muted-foreground">Consultez et gérez les notes de vos élèves par classe</p>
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

      {/* Category Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filtrer par niveau</CardTitle>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>

      {/* Tables by class */}
      {getFilteredClasses().map(classObj => {
        const classGrades = getGradesByClassAndTrimester[classObj.id] || []
        
        return (
          <Card key={classObj.id}>
            <CardHeader>
              <CardTitle className="text-lg">{classObj.nom}</CardTitle>
              <CardDescription>
                {classGrades.length} élèves • {teacherSubjects.map(s => s.nom).join(', ')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {classGrades.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Aucun élève dans cette classe
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 font-medium">Élève</th>
                        <th className="text-center py-3 px-4 font-medium">T1</th>
                        <th className="text-center py-3 px-4 font-medium">T2</th>
                        <th className="text-center py-3 px-4 font-medium">T3</th>
                        <th className="text-center py-3 px-4 font-medium">Moyenne</th>
                      </tr>
                    </thead>
                    <tbody>
                      {classGrades.map(studentGrade => (
                        <tr key={studentGrade.eleveId} className="border-b border-border hover:bg-muted/50">
                          <td className="py-3 px-4 font-medium">
                            {studentGrade.eleveNom}
                          </td>
                          <td className={`text-center py-3 px-4 ${getNoteColor(studentGrade.t1)}`}>
                            {formatNote(studentGrade.t1)}
                          </td>
                          <td className={`text-center py-3 px-4 ${getNoteColor(studentGrade.t2)}`}>
                            {formatNote(studentGrade.t2)}
                          </td>
                          <td className={`text-center py-3 px-4 ${getNoteColor(studentGrade.t3)}`}>
                            {formatNote(studentGrade.t3)}
                          </td>
                          <td className={`text-center py-3 px-4 font-bold ${getNoteColor(studentGrade.moyenne)}`}>
                            {formatNote(studentGrade.moyenne)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )
      })}

      {/* Add new grade section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ajouter une note</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium">Classe</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground mt-1"
              >
                <option value="">Sélectionnez une classe</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.nom}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Élève</label>
              <select
                value={newGradeForm.eleveId}
                onChange={(e) => setNewGradeForm({ ...newGradeForm, eleveId: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground mt-1"
                disabled={!selectedClass}
              >
                <option value="">Sélectionnez</option>
                {students.map(s => {
                  const u = userStorage.getById(s.userId)
                  return (
                    <option key={s.id} value={s.id}>
                      {u?.prenom} {u?.nom}
                    </option>
                  )
                })}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Note (/20)</label>
              <Input
                type="number"
                min="0"
                max="20"
                step="0.5"
                placeholder="0"
                value={newGradeForm.note}
                onChange={(e) => setNewGradeForm({ ...newGradeForm, note: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Trimestre</label>
              <select
                value={selectedTrimester}
                onChange={(e) => setSelectedTrimester(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground mt-1"
              >
                <option value="1">Trimestre 1</option>
                <option value="2">Trimestre 2</option>
                <option value="3">Trimestre 3</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Type</label>
              <select
                value={newGradeForm.type}
                onChange={(e) => setNewGradeForm({ ...newGradeForm, type: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground mt-1"
              >
                <option value="controle">Contrôle</option>
                <option value="devoir">Devoir</option>
                <option value="examen">Examen</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button onClick={handleAddGrade} disabled={!newGradeForm.eleveId || !newGradeForm.note}>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter la note
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent grades */}
      {selectedClass && (
        <Card>
          <CardHeader>
            <CardTitle>Dernières notes saisies</CardTitle>
            <CardDescription>Trimestre {selectedTrimester}</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredGrades.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Aucune note saisie</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-4">Élève</th>
                      <th className="text-left py-2 px-4">Matière</th>
                      <th className="text-left py-2 px-4">Note</th>
                      <th className="text-left py-2 px-4">Type</th>
                      <th className="text-center py-2 px-4">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredGrades.map(grade => {
                      const student = studentStorage.getById(grade.eleveId)
                      const studentUser = student ? userStorage.getById(student.userId) : null
                      const subject = teacherSubjects.find(s => s.id === grade.matiereId)
                      return (
                        <tr key={grade.id} className="border-b border-border hover:bg-muted/50">
                          <td className="py-3 px-4 font-medium">
                            {studentUser?.prenom} {studentUser?.nom}
                          </td>
                          <td className="py-3 px-4">{subject?.nom}</td>
                          <td className="py-3 px-4 font-bold">{grade.note}/20</td>
                          <td className="py-3 px-4 text-sm capitalize">{grade.type}</td>
                          <td className="py-3 px-4 text-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteGrade(grade.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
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
      )}
    </div>
  )
}
