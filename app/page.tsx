'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { GraduationCap, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const { login, isLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      const user = await login(email, password)
      
      // Redirect to appropriate dashboard based on user role
      const roleRedirects: Record<string, string> = {
        admin: '/admin/dashboard',
        bureau: '/bureau/dashboard', 
        prof: '/prof/dashboard',
        parent: '/parent/dashboard',
        eleve: '/eleve/dashboard'
      }
      
      const redirectPath = roleRedirects[user.role] || '/admin/dashboard'
      router.push(redirectPath)
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la connexion')
    }
  }

  const demoAccounts = [
    { email: 'admin@school.local', password: 'admin123', role: 'Administrateur' },
    { email: 'claire.martin@school.local', password: 'bureau123', role: 'Bureau' },
    { email: 'sophie.moreau@school.local', password: 'prof123', role: 'Professeur' },
    { email: 'luc.dupuis@email.com', password: 'parent123', role: 'Parent' },
    { email: 'lea.durand@student.local', password: 'eleve123', role: 'Élève' },
  ]

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Logo Section */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="h-12 w-12 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="h-7 w-7 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-3xl font-bold">GécoEdu</h1>
          <p className="text-muted-foreground">Gestion Complète d&apos;Établissement Éducatif</p>
        </div>

        {/* Login Card */}
        <Card className="border border-border">
          <CardHeader>
            <CardTitle>Connexion</CardTitle>
            <CardDescription>Accédez à votre espace personnel</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="votre.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">
                  Mot de passe
                </label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || !email || !password}
              >
                {isLoading ? (
                  <>
                    <span className="inline-block h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                    Connexion...
                  </>
                ) : (
                  'Se connecter'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Demo Accounts */}
        <Card className="bg-muted/50 border-dashed">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Comptes de démonstration</CardTitle>
            <CardDescription className="text-xs">
              Cliquez sur un compte pour remplir les champs automatiquement
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  onClick={() => {
                    setEmail(account.email)
                    setPassword(account.password)
                  }}
                  className="w-full p-2 text-left text-sm rounded-lg hover:bg-background transition-colors border border-transparent hover:border-border group"
                >
                  <div className="font-medium text-foreground group-hover:text-primary">
                    {account.role}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {account.email}
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
