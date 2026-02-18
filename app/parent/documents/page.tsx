'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileText, Download, Clock } from 'lucide-react'

export default function DocumentsPage() {
  const documents = [
    { id: 1, type: 'Bulletin', name: 'Bulletin Léa Durand T2', status: 'prêt', date: '2024-02-15' },
    { id: 2, type: 'Certificat', name: 'Certificat de scolarité', status: 'traitement', date: '2024-02-18' },
    { id: 3, type: 'Attestation', name: 'Attestation d\'assiduité', status: 'prêt', date: '2024-02-14' },
    { id: 4, type: 'Relevé', name: 'Relevé de notes', status: 'prêt', date: '2024-02-10' },
  ]

  const getStatusIcon = (status: string) => {
    if (status === 'prêt') {
      return <Download className="h-4 w-4 text-green-600" />
    }
    return <Clock className="h-4 w-4 text-amber-600" />
  }

  const getStatusColor = (status: string) => {
    if (status === 'prêt') {
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    }
    return 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Demandes de documents</h2>
        <p className="text-muted-foreground">Téléchargez vos documents officiels</p>
      </div>

      {/* Document Templates */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Documents disponibles</CardTitle>
          <CardDescription>Cliquez pour demander un document</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {['Bulletin de notes', 'Certificat de scolarité', 'Attestation d\'assiduité', 'Relevé de notes', 'Permission', 'Lettre de recommandation'].map((doc, i) => (
              <Button key={i} variant="outline" className="h-20 flex flex-col items-center justify-center gap-2">
                <FileText className="h-5 w-5" />
                <span className="text-xs text-center">{doc}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Requested Documents */}
      <Card>
        <CardHeader>
          <CardTitle>Documents demandés</CardTitle>
          <CardDescription>État de vos demandes</CardDescription>
        </CardHeader>
        <CardContent>
          {documents.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Aucun document demandé</p>
          ) : (
            <div className="space-y-3">
              {documents.map(doc => (
                <div key={doc.id} className="p-4 border border-border rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-semibold text-sm">{doc.name}</p>
                      <p className="text-xs text-muted-foreground">{doc.type}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(doc.status)}`}>
                        {getStatusIcon(doc.status)}
                        {doc.status === 'prêt' ? 'Prêt' : 'Traitement'}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(doc.date).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    {doc.status === 'prêt' && (
                      <Button variant="ghost" size="sm">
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
    </div>
  )
}
