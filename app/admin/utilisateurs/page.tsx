'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { User, UserStatus } from '@/lib/types'
import { userStorage } from '@/lib/storage'
import { Trash2, Edit2, Plus, Search, Filter } from 'lucide-react'

export default function UtilisateursPage() {
  const [users, setUsers] = useState(userStorage.getAll())
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRole, setSelectedRole] = useState<string>('all')
  const [isAddingUser, setIsAddingUser] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    role: 'eleve' as any,
    password: '',
  })

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch = `${user.nom} ${user.prenom} ${user.email}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
      const matchesRole = selectedRole === 'all' || user.role === selectedRole

      return matchesSearch && matchesRole
    })
  }, [users, searchTerm, selectedRole])

  const handleAddUser = () => {
    if (!formData.nom || !formData.email || !formData.role) {
      alert('Veuillez remplir tous les champs')
      return
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      nom: formData.nom,
      prenom: formData.prenom,
      email: formData.email,
      telephone: formData.telephone,
      role: formData.role,
      matricule: `${formData.role.toUpperCase()}-${Date.now()}`,
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: formData.password || 'temp123',
    }

    const updated = [...users, newUser]
    setUsers(updated)
    userStorage.add(newUser)
    resetForm()
    setIsAddingUser(false)
  }

  const handleUpdateUser = () => {
    if (!editingUser || !formData.nom || !formData.email) {
      alert('Veuillez remplir tous les champs')
      return
    }

    const updated = users.map(u =>
      u.id === editingUser.id
        ? {
            ...u,
            nom: formData.nom,
            prenom: formData.prenom,
            email: formData.email,
            telephone: formData.telephone,
            role: formData.role,
          }
        : u
    )

    setUsers(updated)
    userStorage.update(editingUser.id, {
      nom: formData.nom,
      prenom: formData.prenom,
      email: formData.email,
      telephone: formData.telephone,
      role: formData.role,
    })
    resetForm()
    setEditingUser(null)
  }

  const handleDeleteUser = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur?')) {
      const updated = users.filter(u => u.id !== id)
      setUsers(updated)
      userStorage.delete(id)
    }
  }

  const startEditUser = (user: User) => {
    setEditingUser(user)
    setFormData({
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      telephone: user.telephone,
      role: user.role,
      password: '',
    })
  }

  const resetForm = () => {
    setFormData({
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      role: 'eleve',
      password: '',
    })
  }

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      admin: 'Admin',
      bureau: 'Bureau',
      prof: 'Professeur',
      parent: 'Parent',
      eleve: 'Élève',
    }
    return labels[role] || role
  }

  const getRoleColor = (role: string) => {
    const colors: Record<string, string> = {
      admin: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      bureau: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      prof: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      parent: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
      eleve: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    }
    return colors[role] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Gestion des utilisateurs</CardTitle>
              <CardDescription>Gérez tous les utilisateurs du système</CardDescription>
            </div>
            <Button onClick={() => setIsAddingUser(true)} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un utilisateur
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
            >
              <option value="all">Tous les rôles</option>
              <option value="admin">Admin</option>
              <option value="bureau">Bureau</option>
              <option value="prof">Professeur</option>
              <option value="parent">Parent</option>
              <option value="eleve">Élève</option>
            </select>
          </div>

          {/* Form */}
          {(isAddingUser || editingUser) && (
            <div className="p-4 bg-muted rounded-lg space-y-4 border border-border">
              <h3 className="font-semibold">
                {editingUser ? 'Modifier un utilisateur' : 'Ajouter un nouvel utilisateur'}
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  placeholder="Nom"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                />
                <Input
                  placeholder="Prénom"
                  value={formData.prenom}
                  onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                />
                <Input
                  placeholder="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
                <Input
                  placeholder="Téléphone"
                  value={formData.telephone}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                />
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="px-3 py-2 border border-border rounded-md bg-background text-foreground col-span-2"
                >
                  <option value="admin">Admin</option>
                  <option value="bureau">Bureau</option>
                  <option value="prof">Professeur</option>
                  <option value="parent">Parent</option>
                  <option value="eleve">Élève</option>
                </select>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={editingUser ? handleUpdateUser : handleAddUser}
                  size="sm"
                >
                  {editingUser ? 'Mettre à jour' : 'Ajouter'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsAddingUser(false)
                    setEditingUser(null)
                    resetForm()
                  }}
                  size="sm"
                >
                  Annuler
                </Button>
              </div>
            </div>
          )}

          {/* Users Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-4">Nom</th>
                  <th className="text-left py-2 px-4">Email</th>
                  <th className="text-left py-2 px-4">Rôle</th>
                  <th className="text-left py-2 px-4">Téléphone</th>
                  <th className="text-left py-2 px-4">Date création</th>
                  <th className="text-center py-2 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-border hover:bg-muted/50">
                    <td className="py-3 px-4 font-medium">{user.prenom} {user.nom}</td>
                    <td className="py-3 px-4 text-muted-foreground text-xs">{user.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{user.telephone}</td>
                    <td className="py-3 px-4 text-muted-foreground text-xs">
                      {new Date(user.dateCreation).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex justify-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => startEditUser(user)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteUser(user.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              Aucun utilisateur ne correspond à votre recherche
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
