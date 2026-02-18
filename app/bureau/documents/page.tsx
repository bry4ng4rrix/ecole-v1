'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileCheck, FileX, Clock, Download, Trash2 } from 'lucide-react'

export default function DocumentsPage() {
  const documents = [
    { id: 1, name: 'Bulletin de Léa Durand', type: 'Bulletin', status: 'validé', date: '2024-02-15' },
    { id: 2, name: 'Certificat Thomas Marchand', type: 'Certificat', status: 'en_attente', date: '2024-02-18' },
    { id: 3, name: 'Attestation Julie Leclerc', type: 'Attestation', status: 'validé', date: '2024-02-14' },
    { id: 4, name: 'Relevé Marc Petit', type: 'Relevé de notes', status: 'validé', date: '2024-02-12' },
    { id: 5, name: 'Permission Alice Fontaine', type: 'Autorisation', status: 'en_attente', date: '2024-02-18' },
  ]

  const getStatusColor = (status: string) => {
    return status === 'validé'
      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      : 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
  }

  const getStatusIcon = (status: string) => {
    return status === 'validé' ? (
      <FileCheck className="h-4 w-4" />
    ) : (
      <Clock className="h-4 w-4" />
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Gestion des documents</h2>
        <p className="text-muted-foreground">Validez les documents officiels</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Total documents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-green-600">Validés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">3</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-amber-600">En attente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">2</div>
          </CardContent>
        </Card>
      </div>

      {/* Documents Table */}
      <Card>
        <CardHeader>
          <CardTitle>Documents à traiter</CardTitle>
          <CardDescription>Validez ou rejetez les demandes de documents</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-4">Document</th>
                  <th className="text-left py-2 px-4">Type</th>
                  <th className="text-left py-2 px-4">Date demande</th>
                  <th className="text-left py-2 px-4">Statut</th>
                  <th className="text-center py-2 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc.id} className="border-b border-border hover:bg-muted/50">
                    <td className="py-3 px-4 font-medium">{doc.name}</td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{doc.type}</td>
                    <td className="py-3 px-4 text-xs text-muted-foreground">
                      {new Date(doc.date).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="py-3 px-4">
                      <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(doc.status)}`}>
                        {getStatusIcon(doc.status)}
                        {doc.status === 'validé' ? 'Validé' : 'En attente'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex justify-center gap-2">
                        <Button variant="ghost" size="sm" title="Télécharger">
                          <Download className="h-4 w-4" />
                        </Button>
                        {doc.status === 'en_attente' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            title="Rejeter"
                          >
                            <FileX className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
