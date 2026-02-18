'use client'

import { useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { studentStorage, userStorage, classStorage, gradeStorage, subjectStorage } from '@/lib/storage'
import { BookOpen, TrendingUp } from 'lucide-react'

export default function EnfantsPage() {
  const { user } = useAuth()

  const myChildren = useMemo(() => {
    if (!user) return []
    return studentStorage.getAll().filter(s => s.parentId === user.id)
  }, [user])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Suivi de mes enfants</h2>
        <p className="text-muted-foreground">Consultez le dossier de chaque enfant</p>
      </div>

      {myChildren.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            Aucun enfant assigné à votre compte
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {myChildren.map(child => {
            const childUser = userStorage.getById(child.userId)
            const childClass = classStorage.getById(child.classe)
            const childGrades = gradeStorage.getAll().filter(g => g.eleveId === child.id)
            const averageGrade = childGrades.length > 0
              ? (childGrades.reduce((sum, g) => sum + g.note, 0) / childGrades.length).toFixed(2)
              : 'N/A'

            return (
              <Card key={child.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{childUser?.prenom} {childUser?.nom}</CardTitle>
                  <CardDescription>{childClass?.nom}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Status */}
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Statut d&apos;inscription</p>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                      child.statut === 'inscrit'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : child.statut === 'en_attente'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {child.statut === 'inscrit' ? 'Inscrit' : child.statut === 'en_attente' ? 'En attente' : 'Refusé'}
                    </span>
                  </div>

                  {/* Payment Status */}
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Statut de paiement</p>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                      child.paiementStatut === 'payé'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : child.paiementStatut === 'partiel'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {child.paiementStatut === 'payé' ? 'Payé' : child.paiementStatut === 'partiel' ? 'Partiel' : 'Impayé'}
                    </span>
                  </div>

                  {/* Academic Info */}
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground mb-2">Informations académiques</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Notes saisies</span>
                        <span className="font-semibold">{childGrades.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Moyenne générale</span>
                        <span className={`font-semibold ${
                          averageGrade !== 'N/A' && parseFloat(averageGrade as string) >= 10
                            ? 'text-green-600'
                            : averageGrade !== 'N/A' ? 'text-red-600' : ''
                        }`}>
                          {averageGrade !== 'N/A' ? `${averageGrade}/20` : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Detailed Grades */}
                  {childGrades.length > 0 && (
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" />
                        Dernières notes
                      </p>
                      <div className="space-y-1 text-xs max-h-32 overflow-y-auto">
                        {childGrades.slice(-5).map(grade => {
                          const subject = subjectStorage.getAll().find(s => s.id === grade.matiereId)
                          return (
                            <div key={grade.id} className="flex justify-between py-1 border-b border-border/30 last:border-0">
                              <span>{subject?.nom}</span>
                              <span className={`font-semibold ${
                                grade.note >= 10 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {grade.note}/20
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Contact */}
                  <div className="text-xs text-muted-foreground pt-2 border-t border-border">
                    <p>Email: {childUser?.email}</p>
                    <p>Téléphone: {childUser?.telephone}</p>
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
