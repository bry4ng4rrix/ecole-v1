'use client'

import { useState, useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { teacherStorage, classStorage, studentStorage, userStorage, gradeStorage, subjectStorage } from '@/lib/storage'
import { Plus, Trash2 } from 'lucide-react'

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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Saisie de notes</h2>
        <p className="text-muted-foreground">Enregistrez les notes de vos élèves</p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sélection</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-4">
          <div className="flex-1">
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
        </CardContent>
      </Card>

      {/* Add Grade Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ajouter une note</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="mb-4">
            <p className="text-sm text-muted-foreground">
              Matière(s) assignée(s): {teacherSubjects.map(s => s.nom).join(', ') || 'Aucune'}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium">Élève</label>
              <select
                value={newGradeForm.eleveId}
                onChange={(e) => setNewGradeForm({ ...newGradeForm, eleveId: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground mt-1"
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
          </div>
          <Button onClick={handleAddGrade}>
            <Plus className="h-4 w-4 mr-2" />
            Ajouter la note
          </Button>
        </CardContent>
      </Card>

      {/* Grades List */}
      {selectedClass && (
        <Card>
          <CardHeader>
            <CardTitle>Notes saisies</CardTitle>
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
