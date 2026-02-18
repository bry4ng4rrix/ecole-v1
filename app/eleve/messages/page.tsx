'use client'

import { useState, useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { messageStorage, userStorage } from '@/lib/storage'
import { Send, Mail } from 'lucide-react'

export default function MessagesPage() {
  const { user } = useAuth()
  const [messages, setMessages] = useState(messageStorage.getAll())
  const [newMessage, setNewMessage] = useState({
    destinataire: '',
    sujet: '',
    contenu: '',
  })

  const inbox = useMemo(() => {
    return messages
      .filter(m => m.destinataire === user?.id)
      .sort((a, b) => new Date(b.dateEnvoi).getTime() - new Date(a.dateEnvoi).getTime())
  }, [messages, user?.id])

  const unreadCount = inbox.filter(m => !m.lu).length

  const handleSendMessage = () => {
    if (!newMessage.destinataire || !newMessage.sujet || !newMessage.contenu) {
      alert('Veuillez remplir tous les champs')
      return
    }

    const message = {
      id: Math.random().toString(36).substr(2, 9),
      expediteur: user!.id,
      destinataire: newMessage.destinataire,
      sujet: newMessage.sujet,
      contenu: newMessage.contenu,
      dateEnvoi: new Date().toISOString(),
      lu: false,
    }

    const updated = [...messages, message]
    setMessages(updated)
    messageStorage.add(message)
    setNewMessage({ destinataire: '', sujet: '', contenu: '' })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Messagerie</h2>
        <p className="text-muted-foreground">Communiquez avec vos professeurs et l&apos;administration</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div>
          <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-blue-600 dark:text-blue-400 flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Boîte de réception
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{unreadCount}</p>
              <p className="text-xs text-blue-600/70 dark:text-blue-400/70">Non lus</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Send Message Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Envoyer un message</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">À</label>
                <select
                  value={newMessage.destinataire}
                  onChange={(e) => setNewMessage({ ...newMessage, destinataire: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground mt-1"
                >
                  <option value="">Sélectionnez un destinataire</option>
                  {userStorage.getAll()
                    .filter(u => u.id !== user?.id && (u.role === 'prof' || u.role === 'bureau'))
                    .map(u => (
                      <option key={u.id} value={u.id}>
                        {u.prenom} {u.nom} ({u.role === 'prof' ? 'Professeur' : 'Bureau'})
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Sujet</label>
                <Input
                  placeholder="Sujet du message"
                  value={newMessage.sujet}
                  onChange={(e) => setNewMessage({ ...newMessage, sujet: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Message</label>
                <textarea
                  placeholder="Votre message..."
                  value={newMessage.contenu}
                  onChange={(e) => setNewMessage({ ...newMessage, contenu: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground mt-1 min-h-32 resize-none"
                />
              </div>
              <Button onClick={handleSendMessage} className="w-full">
                <Send className="h-4 w-4 mr-2" />
                Envoyer
              </Button>
            </CardContent>
          </Card>

          {/* Received Messages */}
          <Card>
            <CardHeader>
              <CardTitle>Messages reçus</CardTitle>
              <CardDescription>
                {inbox.length} message{inbox.length > 1 ? 's' : ''}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {inbox.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Aucun message</p>
              ) : (
                <div className="space-y-2">
                  {inbox.map(message => {
                    const sender = userStorage.getById(message.expediteur)
                    return (
                      <div
                        key={message.id}
                        className={`p-4 border rounded-lg ${message.lu ? 'bg-background' : 'bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800'}`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-semibold text-sm">
                              {sender?.prenom} {sender?.nom}
                            </p>
                            <p className="text-sm mt-1 font-medium">{message.sujet}</p>
                            <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                              {message.contenu}
                            </p>
                          </div>
                          <p className="text-xs text-muted-foreground ml-4 whitespace-nowrap">
                            {new Date(message.dateEnvoi).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
