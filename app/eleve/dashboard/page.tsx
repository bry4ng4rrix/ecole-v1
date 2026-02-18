'use client'

import { useState, useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { studentStorage, classStorage, gradeStorage, subjectStorage, userStorage, attendanceStorage } from '@/lib/storage'
import { 
  BookOpen, TrendingUp, TrendingDown, Calendar, FileText, MessageSquare, Menu, X, LogOut, Bell, User, Home, Award, Clock, BarChart3, Download, Settings, CheckCircle, AlertCircle, GraduationCap, Users, Target, Star, BookMarked, ClipboardList, Activity, DollarSign, Mail, Phone, MapPin
} from 'lucide-react'
import Link from 'next/link'

export default function EleveDashboard() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('home')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const menuItems = [
    { id: 'home', label: 'Tableau de bord', icon: Home },
    { id: 'profil', label: 'Mon Profil', icon: User },
    { id: 'academique', label: 'Gestion Académique', icon: BookOpen },
    { id: 'notes', label: 'Notes & Résultats', icon: BarChart3 },
    { id: 'presence', label: 'Présence', icon: Clock },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'documents', label: 'Mes Documents', icon: FileText },
    { id: 'emploi-du-temps', label: 'Emploi du temps', icon: Calendar }
  ]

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

  const attendanceStats = useMemo(() => {
    if (!studentInfo) return { rate: 0, present: 0, absent: 0, justified: 0 }
    
    const attendance = attendanceStorage.getByEleveId(studentInfo.id)
    const present = attendance.filter(a => a.present).length
    const absent = attendance.filter(a => !a.present).length
    const justified = attendance.filter(a => !a.present && a.justifie).length
    const rate = attendance.length > 0 ? Math.round((present / attendance.length) * 100) : 0
    
    return { rate, present, absent, justified }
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

    // Calculate trimester averages
    const trimesterAverages: Record<number, number> = {}
    for (let t = 1; t <= 3; t++) {
      const trimesterGrades = grades.filter(g => g.trimestre === t)
      if (trimesterGrades.length > 0) {
        trimesterAverages[t] = parseFloat((trimesterGrades.reduce((sum, g) => sum + g.note, 0) / trimesterGrades.length).toFixed(2))
      }
    }

    return {
      average,
      bestGrade,
      worstGrade,
      totalGrades: grades.length,
      attendanceRate: attendanceStats.rate,
      trimesterAverages,
      subjects: [...new Set(grades.map(g => g.matiereId))].length
    }
  }, [grades, attendanceStats])

  const DashboardOverview = () => (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Tableau de bord</h1>
        <p className="text-muted-foreground mt-1">Bienvenue sur votre espace étudiant</p>
      </div>

      {/* Enhanced Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Moyenne générale" value={stats.average !== 'N/A' ? `${stats.average}/20` : 'N/A'} change="+2.5%" icon={BarChart3} trend="up" />
        <StatCard title="Taux présence" value={`${stats.attendanceRate}%`} change="+1%" icon={Clock} trend="up" />
        <StatCard title="Meilleure note" value={`${stats.bestGrade}/20`} change="+0.5%" icon={Award} trend="up" />
        <StatCard title="Matières" value={stats.subjects} change="0%" icon={BookOpen} trend="stable" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Overview */}
        <div className="lg:col-span-2 bg-card rounded-lg border border-border p-6">
          <h2 className="text-xl font-bold mb-4">Mon profil</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-primary" />
              </div>
              <div>
                <p className="text-lg font-bold">{user?.prenom} {user?.nom}</p>
                <p className="text-sm text-muted-foreground">{classInfo?.nom}</p>
                <p className="text-xs text-muted-foreground">Matricule: 24-{studentInfo?.id.slice(-3).toUpperCase()}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="text-sm font-medium">{user?.email}</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground">Statut</p>
                <p className={`text-sm font-medium ${
                  studentInfo?.statut === 'inscrit' ? 'text-green-600' : 'text-amber-600'
                }`}>
                  {studentInfo?.statut === 'inscrit' ? 'Inscrit' : 'En attente'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card rounded-lg border border-border p-6">
          <h2 className="text-xl font-bold mb-4">Actions rapides</h2>
          <div className="space-y-2">
            <Link href="/eleve/notes">
              <button className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 flex items-center gap-2 text-sm font-medium">
                <BookOpen className="w-4 h-4" /> Voir mes notes
              </button>
            </Link>
            <Link href="/eleve/documents">
              <button className="w-full px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 flex items-center gap-2 text-sm font-medium">
                <FileText className="w-4 h-4" /> Mes documents
              </button>
            </Link>
            <Link href="/eleve/messages">
              <button className="w-full px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 flex items-center gap-2 text-sm font-medium">
                <MessageSquare className="w-4 h-4" /> Messages
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Trimester Performance */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h2 className="text-xl font-bold mb-4">Performance par trimestre</h2>
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map(trimester => (
            <div key={trimester} className="p-4 bg-muted rounded-lg text-center">
              <p className="text-sm text-muted-foreground">Trimestre {trimester}</p>
              <p className={`text-2xl font-bold mt-2 ${
                stats.trimesterAverages[trimester] >= 10 ? 'text-green-600' : 'text-red-600'
              }`}>
                {stats.trimesterAverages[trimester] ? `${stats.trimesterAverages[trimester]}/20` : 'N/A'}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activities */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h2 className="text-xl font-bold mb-4">Dernières notes</h2>
        <div className="space-y-3">
          {grades.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">Aucune note saisie pour le moment</p>
          ) : (
            grades.slice(-5).reverse().map(grade => {
              const subject = subjectStorage.getAll().find(s => s.id === grade.matiereId)
              return (
                <div key={grade.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{subject?.nom}</p>
                    <p className="text-xs text-muted-foreground capitalize">{grade.type} • T{grade.trimestre}</p>
                  </div>
                  <span className={`font-bold text-lg ${
                    grade.note >= 10 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {grade.note}/20
                  </span>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )

  const ProfileManagement = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mon Profil</h1>
        <p className="text-muted-foreground mt-1">Informations personnelles et académiques</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Informations personnelles
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Nom complet</p>
              <p className="font-medium">{user?.prenom} {user?.nom}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{user?.email}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Matricule</p>
              <p className="font-medium font-mono">24-{studentInfo?.id.slice(-3).toUpperCase()}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Date de naissance</p>
              <p className="font-medium">{studentInfo?.dateNaissance ? new Date(studentInfo.dateNaissance).toLocaleDateString('fr-FR') : 'Non renseignée'}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Informations académiques
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Classe</p>
              <p className="font-medium">{classInfo?.nom}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Statut d'inscription</p>
              <p className={`font-medium ${
                studentInfo?.statut === 'inscrit' ? 'text-green-600' : 'text-amber-600'
              }`}>
                {studentInfo?.statut === 'inscrit' ? 'Inscrit' : 'En attente'}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Date d'inscription</p>
              <p className="font-medium">{studentInfo?.dateInscription ? new Date(studentInfo.dateInscription).toLocaleDateString('fr-FR') : 'Non renseignée'}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Année scolaire</p>
              <p className="font-medium">2024-2025</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const AcademicManagement = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion Académique</h1>
        <p className="text-muted-foreground mt-1">Suivi de vos performances et matières</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Statistiques académiques</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                <span className="text-sm">Moyenne générale</span>
                <span className={`font-bold text-lg ${
                  stats.average !== 'N/A' && parseFloat(stats.average as string) >= 10 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stats.average !== 'N/A' ? `${stats.average}/20` : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                <span className="text-sm">Nombre de matières</span>
                <span className="font-bold text-lg">{stats.subjects}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                <span className="text-sm">Total des notes</span>
                <span className="font-bold text-lg">{stats.totalGrades}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                <span className="text-sm">Meilleure note</span>
                <span className="font-bold text-lg text-green-600">{stats.bestGrade}/20</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performance par matière</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {subjectStorage.getAll().slice(0, 5).map(subject => {
                const subjectGrades = grades.filter(g => g.matiereId === subject.id)
                const avg = subjectGrades.length > 0 
                  ? (subjectGrades.reduce((sum, g) => sum + g.note, 0) / subjectGrades.length).toFixed(1)
                  : 'N/A'
                
                return (
                  <div key={subject.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-4 h-4 text-primary" />
                      <span className="font-medium">{subject.nom}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-muted-foreground">{subjectGrades.length} notes</span>
                      <span className={`font-bold ${
                        avg !== 'N/A' && parseFloat(avg) >= 10 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {avg !== 'N/A' ? `${avg}/20` : 'N/A'}
                      </span>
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

  const GradesResults = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Notes & Résultats</h1>
          <p className="text-muted-foreground mt-1">Consultez vos performances académiques</p>
        </div>
        <Link href="/eleve/notes">
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 font-medium">
            <BarChart3 className="w-4 h-4" /> Voir toutes les notes
          </button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Résumé des notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="text-center">
                <p className="text-3xl font-bold">{stats.totalGrades}</p>
                <p className="text-sm text-muted-foreground">Notes totales</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">{stats.average !== 'N/A' ? stats.average : 'N/A'}</p>
                <p className="text-sm text-muted-foreground">Moyenne générale</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">{stats.bestGrade}</p>
                <p className="text-sm text-muted-foreground">Meilleure note</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Dernières évaluations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {grades.slice(-10).reverse().map(grade => {
                const subject = subjectStorage.getAll().find(s => s.id === grade.matiereId)
                return (
                  <div key={grade.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{subject?.nom}</p>
                        <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                          T{grade.trimestre}
                        </span>
                      </div>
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
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const AttendanceTracking = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Présence</h1>
        <p className="text-muted-foreground mt-1">Suivi de vos présences et absences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Taux de présence</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-4xl font-bold">{attendanceStats.rate}%</p>
              <p className="text-sm text-muted-foreground">Présence totale</p>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Détail des présences</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-2xl font-bold text-green-600">{attendanceStats.present}</p>
                <p className="text-sm text-muted-foreground">Présences</p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-2xl font-bold text-red-600">{attendanceStats.absent}</p>
                <p className="text-sm text-muted-foreground">Absences</p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-2xl font-bold text-amber-600">{attendanceStats.justified}</p>
                <p className="text-sm text-muted-foreground">Justifiées</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const Communications = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Messages</h1>
          <p className="text-muted-foreground mt-1">Communication avec professeurs et administration</p>
        </div>
        <Link href="/eleve/messages">
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 font-medium">
            <MessageSquare className="w-4 h-4" /> Voir tous les messages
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
                { from: 'Prof. Martin', subject: 'Note du contrôle de mathématiques', time: 'Il y a 2h', unread: true },
                { from: 'Prof. Dubois', subject: 'Devoir de français à rendre', time: 'Il y a 1j', unread: false },
                { from: 'Administration', subject: 'Réunion parents-professeurs', time: 'Il y a 2j', unread: false }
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
                <Mail className="w-4 h-4" /> Contacter un professeur
              </button>
              <button className="w-full px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 flex items-center gap-2 text-sm font-medium">
                <Bell className="w-4 h-4" /> Voir les annonces
              </button>
              <button className="w-full px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 flex items-center gap-2 text-sm font-medium">
                <Phone className="w-4 h-4" /> Contacter l'administration
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const MyDocuments = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mes Documents</h1>
        <p className="text-muted-foreground mt-1">Accédez à vos documents scolaires</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Documents académiques</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                'Bulletin trimestriel T1',
                'Bulletin trimestriel T2',
                'Bulletin trimestriel T3',
                'Bulletin annuel',
                'Relevé de notes',
                'Certificat de scolarité'
              ].map((doc, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <p className="font-medium">{doc}</p>
                  <button className="text-primary font-medium hover:underline flex items-center gap-2">
                    <Download className="w-4 h-4" /> Télécharger
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Documents administratifs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                'Attestation de scolarité',
                'Carte d\'étudiant',
                'Convocation',
                'Autorisation parentale',
                'Fiche d\'inscription',
                'Règlement intérieur'
              ].map((doc, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <p className="font-medium">{doc}</p>
                  <button className="text-primary font-medium hover:underline flex items-center gap-2">
                    <Download className="w-4 h-4" /> Télécharger
                  </button>
                </div>
              ))}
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
        <p className="text-muted-foreground mt-1">Consultez votre planning hebdomadaire</p>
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
                  {i === 0 && '8h-10h: Mathématiques • 10h-12h: Français'}
                  {i === 1 && '8h-10h: Histoire-Géo • 14h-16h: Anglais'}
                  {i === 2 && '8h-10h: SVT • 10h-12h: Physique-Chimie'}
                  {i === 3 && '8h-10h: Français • 14h-16h: EPS'}
                  {i === 4 && '8h-10h: Mathématiques • 10h-12h: Technologie'}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return <DashboardOverview />
      case 'profil': return <ProfileManagement />
      case 'academique': return <AcademicManagement />
      case 'notes': return <GradesResults />
      case 'presence': return <AttendanceTracking />
      case 'messages': return <Communications />
      case 'documents': return <MyDocuments />
      case 'emploi-du-temps': return <ScheduleManagement />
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
              <h1 className="text-2xl font-bold text-primary">Espace Étudiant</h1>
              <p className="text-xs text-muted-foreground">Portail Étudiant Sécurisé</p>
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
  trend: 'up' | 'down' | 'stable'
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
          ) : trend === 'down' ? (
            <TrendingDown className="h-3 w-3 text-red-600" />
          ) : (
            <div className="h-3 w-3 bg-yellow-500 rounded-full"></div>
          )}
          {change}
        </p>
      </CardContent>
    </Card>
  )
}
