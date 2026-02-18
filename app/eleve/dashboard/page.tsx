'use client'

import { useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { studentStorage, classStorage, gradeStorage, subjectStorage, userStorage } from '@/lib/storage'
import { BookOpen, TrendingUp, Calendar, FileText, MessageSquare } from 'lucide-react'
import Link from 'next/link'

export default function EleveDashboard() {
  const { user } = useAuth()

  const studentInfo = useMemo(() => {
    if (!user) return null
    return studentStorage.getByUserId(user.id)
  }, [user])

  const classInfo = useMemo(() => {
    if (!studentInfo) return null
    return classStorage.getById(studentInfo.classe)
  }, [studentInfo])

  const grades = useMemo(() => {
    if (!studentInfo) return []
    return gradeStorage.getAll().filter(g => g.eleveId === studentInfo.id)
  }, [studentInfo])

  const stats = useMemo(() => {
    const average = grades.length > 0
      ? (grades.reduce((sum, g) => sum + g.note, 0) / grades.length).toFixed(2)
      : 'N/A'
    
    const bestGrade = grades.length > 0
      ? Math.max(...grades.map(g => g.note))
      : 0

    const worstGrade = grades.length > 0
      ? Math.min(...grades.map(g => g.note))
      : 0

    return {
      average,
      bestGrade,
      worstGrade,
      totalGrades: grades.length,
    }
  }, [grades])

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-linear-to-r from-primary to-primary/80 text-primary-foreground rounded-lg p-6">
        <p className="text-sm opacity-90 mb-2">Bienvenue</p>
        <h1 className="text-3xl font-bold mb-1">{user?.prenom} {user?.nom}</h1>
        <p className="opacity-90">{classInfo?.nom}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Moyenne générale</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${
              stats.average !== 'N/A' && parseFloat(stats.average as string) >= 10
                ? 'text-green-600'
                : stats.average !== 'N/A' ? 'text-red-600' : ''
            }`}>
              {stats.average !== 'N/A' ? `${stats.average}/20` : 'N/A'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Meilleure note</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.bestGrade > 0 ? `${stats.bestGrade}/20` : 'N/A'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Note la plus basse</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {stats.worstGrade > 0 ? `${stats.worstGrade}/20` : 'N/A'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalGrades}</div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Link href="/eleve/notes">
              <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
                <BookOpen className="h-6 w-6" />
                <span className="text-xs text-center">Mes notes</span>
              </Button>
            </Link>
            <Link href="/eleve/documents">
              <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
                <FileText className="h-6 w-6" />
                <span className="text-xs text-center">Documents</span>
              </Button>
            </Link>
            <Link href="/eleve/messages">
              <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2">
                <MessageSquare className="h-6 w-6" />
                <span className="text-xs text-center">Messages</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Recent Grades */}
      <Card>
        <CardHeader>
          <CardTitle>Dernières notes</CardTitle>
          <CardDescription>Vos évaluations récentes</CardDescription>
        </CardHeader>
        <CardContent>
          {grades.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Aucune note saisie pour le moment</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {grades.slice(-10).map(grade => {
                const subject = subjectStorage.getAll().find(s => s.id === grade.matiereId)
                return (
                  <div key={grade.id} className="p-3 bg-muted rounded-lg flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{subject?.nom}</p>
                      <p className="text-xs text-muted-foreground capitalize">{grade.type}</p>
                    </div>
                    <span className={`font-bold text-lg ${
                      grade.note >= 10 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {grade.note}/20
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Important Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Informations importantes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-3 border border-border rounded-lg">
            <p className="text-sm font-semibold">Classe</p>
            <p className="text-sm text-muted-foreground mt-1">{classInfo?.nom}</p>
          </div>
          <div className="p-3 border border-border rounded-lg">
            <p className="text-sm font-semibold">Statut d&apos;inscription</p>
            <p className={`text-sm mt-1 font-medium ${
              studentInfo?.statut === 'inscrit' ? 'text-green-600' : 'text-amber-600'
            }`}>
              {studentInfo?.statut === 'inscrit' ? 'Inscrit' : 'En attente'}
            </p>
          </div>
          <div className="p-3 border border-border rounded-lg">
            <p className="text-sm font-semibold">Année scolaire</p>
            <p className="text-sm text-muted-foreground mt-1">2024-2025</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
