'use client'

import { useState, useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { messageStorage, userStorage, studentStorage, teacherStorage } from '@/lib/storage'
import { Send, Mail, MessageCircle, Reply, Forward, Trash2, Search, Users, Clock } from 'lucide-react'

export default function MessagesPage() {
  const { user } = useAuth()
  const [messages, setMessages] = useState(messageStorage.getAll())
  const [newMessage, setNewMessage] = useState({
    destinataire: '',
    sujet: '',
    contenu: '',
  })
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTab, setSelectedTab] = useState<'inbox' | 'sent' | 'all'>('inbox')
  const [showCompose, setShowCompose] = useState(false)

  // Get available recipients (students from teacher's classes)
  const availableRecipients = useMemo(() => {
    if (!user) return []
    
    const teacher = teacherStorage.getByUserId(user.id)
    if (!teacher) return []
    
    const students = studentStorage.getAll().filter(s => 
      teacher.classes.includes(s.classe)
    )
    
    return students.map(student => {
      const studentUser = userStorage.getById(student.userId)
      return {
        id: student.id,
        name: studentUser ? `${studentUser.prenom} ${studentUser.nom}` : 'Inconnu',
        class: student.classe
      }
    })
  }, [user])

  const filteredMessages = useMemo(() => {
    let filtered = messages
    
    // Filter by tab
    if (selectedTab === 'inbox') {
      filtered = filtered.filter(m => m.destinataire === user?.id)
    } else if (selectedTab === 'sent') {
      filtered = filtered.filter(m => m.expediteur === user?.id)
    }
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(m => 
        m.sujet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.contenu.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    return filtered.sort((a, b) => new Date(b.dateEnvoi).getTime() - new Date(a.dateEnvoi).getTime())
  }, [messages, user?.id, searchTerm, selectedTab])

  const unreadCount = useMemo(() => {
    return messages.filter(m => m.destinataire === user?.id && !m.lu).length
  }, [messages, user?.id])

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
    setShowCompose(false)
    alert('Message envoyé avec succès!')
  }

  const handleMarkAsRead = (messageId: string) => {
    const updated = messages.map(m => 
      m.id === messageId ? { ...m, lu: true } : m
    )
    setMessages(updated)
    messageStorage.update(messageId, { lu: true })
  }

  const handleDeleteMessage = (messageId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce message?')) {
      const updated = messages.filter(m => m.id !== messageId)
      setMessages(updated)
      messageStorage.delete(messageId)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Il y a quelques minutes'
    if (diffInHours < 24) return `Il y a ${diffInHours}h`
    if (diffInHours < 48) return 'Hier'
    return date.toLocaleDateString('fr-FR')
  }

  const getMessageSender = (message: any) => {
    const sender = userStorage.getById(message.expediteur)
    return sender ? `${sender.prenom} ${sender.nom}` : 'Utilisateur inconnu'
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Messages</h1>
          <p className="text-muted-foreground mt-1">
            Communication avec les élèves et parents
          </p>
        </div>
        <Button onClick={() => setShowCompose(!showCompose)} className="flex items-center gap-2">
          <Send className="h-4 w-4" />
          Nouveau message
        </Button>
      </div>

      {/* Compose Message */}
      {showCompose && (
        <Card>
          <CardHeader>
            <CardTitle>Composer un message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Destinataire</label>
              <select
                value={newMessage.destinataire}
                onChange={(e) => setNewMessage({ ...newMessage, destinataire: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="">Sélectionner un élève</option>
                {availableRecipients.map(recipient => (
                  <option key={recipient.id} value={recipient.id}>
                    {recipient.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Sujet</label>
              <Input
                value={newMessage.sujet}
                onChange={(e) => setNewMessage({ ...newMessage, sujet: e.target.value })}
                placeholder="Sujet du message"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Message</label>
              <textarea
                value={newMessage.contenu}
                onChange={(e) => setNewMessage({ ...newMessage, contenu: e.target.value })}
                placeholder="Contenu du message"
                rows={4}
                className="w-full px-3 py-2 border border-border rounded-md bg-background resize-none"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSendMessage} className="flex items-center gap-2">
                <Send className="h-4 w-4" />
                Envoyer
              </Button>
              <Button variant="outline" onClick={() => setShowCompose(false)}>
                Annuler
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un message..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant={selectedTab === 'inbox' ? 'default' : 'outline'}
                onClick={() => setSelectedTab('inbox')}
                className="flex items-center gap-2"
              >
                <Mail className="h-4 w-4" />
                Boîte de réception
                {unreadCount > 0 && (
                  <span className="bg-destructive text-destructive-foreground px-2 py-1 rounded-full text-xs">
                    {unreadCount}
                  </span>
                )}
              </Button>
              <Button
                variant={selectedTab === 'sent' ? 'default' : 'outline'}
                onClick={() => setSelectedTab('sent')}
                className="flex items-center gap-2"
              >
                <Send className="h-4 w-4" />
                Messages envoyés
              </Button>
              <Button
                variant={selectedTab === 'all' ? 'default' : 'outline'}
                onClick={() => setSelectedTab('all')}
                className="flex items-center gap-2"
              >
                <MessageCircle className="h-4 w-4" />
                Tous
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Messages List */}
      <Card>
        <CardHeader>
          <CardTitle>
            {selectedTab === 'inbox' ? 'Boîte de réception' : 
             selectedTab === 'sent' ? 'Messages envoyés' : 'Tous les messages'}
          </CardTitle>
          <CardDescription>
            {filteredMessages.length} message{filteredMessages.length > 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredMessages.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {searchTerm ? 'Aucun message trouvé' : 'Aucun message'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMessages.map((message: any) => (
                <div
                  key={message.id}
                  className={`p-4 border border-border rounded-lg hover:bg-muted transition-colors ${
                    !message.lu && message.destinataire === user?.id ? 'bg-primary/5 border-primary/20' : ''
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{message.sujet}</h3>
                        {!message.lu && message.destinataire === user?.id && (
                          <span className="bg-primary text-primary-foreground px-2 py-1 rounded-full text-xs">
                            Nouveau
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {message.expediteur === user?.id 
                          ? `Envoyé à: ${availableRecipients.find(r => r.id === message.destinataire)?.name || 'Destinataire inconnu'}`
                          : `De: ${getMessageSender(message)}`
                        }
                      </p>
                      <p className="text-sm">{message.contenu}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {formatDate(message.dateEnvoi)}
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    {message.destinataire === user?.id && !message.lu && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleMarkAsRead(message.id)}
                        className="flex items-center gap-1"
                      >
                        <Reply className="h-3 w-3" />
                        Marquer comme lu
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteMessage(message.id)}
                      className="flex items-center gap-1 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                      Supprimer
                    </Button>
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
