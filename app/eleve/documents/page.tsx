'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileText, Download, Plus } from 'lucide-react'

export default function DocumentsPage() {
  const documents = [
    { id: 1, type: 'Bulletin', name: 'Bulletin T2', date: '2024-02-15', available: true },
    { id: 2, type: 'Bulletin', name: 'Bulletin T1', date: '2024-12-20', available: true },
    { id: 3, type: 'Certificat', name: 'Certificat de scolarité', date: '2024-02-10', available: true },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Mes documents</h2>
        <p className="text-muted-foreground">Consultez et téléchargez vos documents</p>
      </div>

      {/* Available Documents */}
      <Card>
        <CardHeader>
          <CardTitle>Bulletins et certificats</CardTitle>
          <CardDescription>Documents disponibles pour téléchargement</CardDescription>
        </CardHeader>
        <CardContent>
          {documents.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Aucun document disponible</p>
          ) : (
            <div className="space-y-3">
              {documents.map(doc => (
                <div key={doc.id} className="p-4 border border-border rounded-lg flex items-center justify-between hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-semibold text-sm">{doc.name}</p>
                      <p className="text-xs text-muted-foreground">{doc.type}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-muted-foreground">
                      {new Date(doc.date).toLocaleDateString('fr-FR')}
                    </p>
                    {doc.available && (
                      <Button variant="ghost" size="sm" className="text-primary">
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Request Documents */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Demander un document</CardTitle>
          <CardDescription>Demandes envoyées au secrétariat</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 mb-4">
            {[
              'Attestation d\'assiduité',
              'Relevé de notes',
              'Certificat de bonne conduite',
              'Lettre de recommandation',
            ].map((doc, i) => (
              <Button key={i} variant="outline" className="w-full justify-start">
                <Plus className="h-4 w-4 mr-2" />
                {doc}
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Les demandes sont traitées en 24-48 heures
          </p>
        </CardContent>
      </Card>

      {/* Important Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Important</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            Les documents peuvent être téléchargés au format PDF. Conservez une copie de vos bulletins en cas de besoin.
          </p>
          <div className="p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="text-blue-900 dark:text-blue-200 font-medium">Conseil</p>
            <p className="text-blue-800 dark:text-blue-300 text-xs mt-1">
              Téléchargez régulièrement vos bulletins et certificats pour conserver un dossier personnel complet.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
