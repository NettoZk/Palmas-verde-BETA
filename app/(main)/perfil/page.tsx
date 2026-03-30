'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '@/lib/firebase'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { User, Mail, Edit2, LogOut, TreeDeciduous, Calendar, MapPin, Leaf } from 'lucide-react'
import { toast } from 'sonner'
import { TreeRecord } from '@/types'

export default function PerfilPage() {
  const router = useRouter()
  const { user, loading, logout, updateUserProfile } = useAuth()
  const [userTrees, setUserTrees] = useState<TreeRecord[]>([])
  const [loadingTrees, setLoadingTrees] = useState(true)
  
  // Edit form state
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function fetchUserTrees() {
      if (!user || !isFirebaseConfigured || !db) {
        setLoadingTrees(false)
        return
      }

      try {
        const q = query(
          collection(db, 'treeRecords'),
          where('userId', '==', user.uid),
          orderBy('data', 'desc')
        )
        const snapshot = await getDocs(q)
        const trees = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          data: doc.data().data?.toDate() || new Date(),
        })) as TreeRecord[]
        setUserTrees(trees)
      } catch (error) {
        console.error('Error fetching user trees:', error)
        // If index not found, try without orderBy
        try {
          const q = query(
            collection(db, 'treeRecords'),
            where('userId', '==', user.uid)
          )
          const snapshot = await getDocs(q)
          const trees = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            data: doc.data().data?.toDate() || new Date(),
          })) as TreeRecord[]
          // Sort client-side
          trees.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
          setUserTrees(trees)
        } catch (fallbackError) {
          console.error('Fallback query also failed:', fallbackError)
        }
      } finally {
        setLoadingTrees(false)
      }
    }

    fetchUserTrees()
  }, [user])

  useEffect(() => {
    if (user) {
      setEditName(user.displayName || '')
      setEditEmail(user.email || '')
    }
  }, [user])

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Você saiu da sua conta')
      router.push('/login')
    } catch (error) {
      console.error(error)
      toast.error('Erro ao sair')
    }
  }

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      toast.error('Nome é obrigatório')
      return
    }

    setSaving(true)
    try {
      await updateUserProfile(editName, editEmail)
      toast.success('Perfil atualizado!')
      setEditDialogOpen(false)
    } catch (error) {
      console.error(error)
      toast.error('Erro ao atualizar perfil')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <User className="w-12 h-12 text-primary animate-pulse" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <main className="min-h-screen">
        <header className="bg-primary text-primary-foreground">
          <div className="max-w-lg mx-auto px-4 py-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-foreground/20 rounded-full flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Meu Perfil</h1>
                <p className="text-primary-foreground/80 text-sm">Gerencie sua conta</p>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-lg mx-auto px-4 py-6">
          <Card className="border-border/50 text-center">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-muted-foreground" />
              </div>
              <h2 className="text-lg font-semibold mb-2">Entre na sua conta</h2>
              <p className="text-muted-foreground text-sm mb-6">
                Faça login para ver seu perfil e suas contribuições
              </p>
              <div className="flex flex-col gap-3">
                <Link href="/login">
                  <Button className="w-full">Fazer Login</Button>
                </Link>
                <Link href="/cadastro">
                  <Button variant="outline" className="w-full">Criar Conta</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="bg-primary text-primary-foreground">
        <div className="max-w-lg mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-foreground/20 rounded-full flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Meu Perfil</h1>
              <p className="text-primary-foreground/80 text-sm">Gerencie sua conta</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* User Info Card */}
        <Card className="border-border/50 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Avatar'}
                    className="w-16 h-16 rounded-full object-cover"
                    crossOrigin="anonymous"
                  />
                ) : (
                  <span className="text-2xl font-bold text-primary-foreground">
                    {user.displayName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-foreground">
                  {user.displayName || 'Usuário'}
                </h2>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 py-2">
                <User className="w-4 h-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Nome</p>
                  <p className="text-sm text-foreground">{user.displayName || 'Não informado'}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center gap-3 py-2">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm text-foreground">{user.email}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center gap-3 py-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Membro desde</p>
                  <p className="text-sm text-foreground">
                    {user.metadata.creationTime
                      ? new Date(user.metadata.creationTime).toLocaleDateString('pt-BR')
                      : 'Não disponível'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex-1">
                    <Edit2 className="w-4 h-4 mr-2" />
                    Editar Perfil
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Editar Perfil</DialogTitle>
                    <DialogDescription>
                      Atualize suas informações pessoais
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="editName">Nome</Label>
                      <Input
                        id="editName"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Seu nome"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="editEmail">Email</Label>
                      <Input
                        id="editEmail"
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        placeholder="seu@email.com"
                        disabled={user.providerData[0]?.providerId === 'google.com'}
                      />
                      {user.providerData[0]?.providerId === 'google.com' && (
                        <p className="text-xs text-muted-foreground">
                          Email gerenciado pelo Google
                        </p>
                      )}
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleSaveProfile} disabled={saving}>
                      {saving ? 'Salvando...' : 'Salvar'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Button variant="destructive" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* User Stats */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Leaf className="w-5 h-5 text-primary" />
              Minhas Contribuições
            </CardTitle>
            <CardDescription>
              Árvores que você registrou no aplicativo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-secondary/50 rounded-xl p-4 text-center mb-4">
              <TreeDeciduous className="w-8 h-8 text-primary mx-auto mb-2" />
              <p className="text-3xl font-bold text-foreground">{userTrees.length}</p>
              <p className="text-sm text-muted-foreground">
                {userTrees.length === 1 ? 'árvore registrada' : 'árvores registradas'}
              </p>
            </div>

            {loadingTrees ? (
              <div className="text-center py-4">
                <p className="text-muted-foreground text-sm">Carregando...</p>
              </div>
            ) : userTrees.length > 0 ? (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-foreground">Registros recentes</h4>
                {userTrees.slice(0, 5).map((tree) => (
                  <div
                    key={tree.id}
                    className="flex items-center gap-3 p-3 bg-card border border-border rounded-lg"
                  >
                    {tree.imageUrl ? (
                      <img
                        src={tree.imageUrl}
                        alt={tree.nomePopular}
                        className="w-10 h-10 rounded-lg object-cover"
                        crossOrigin="anonymous"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <TreeDeciduous className="w-5 h-5 text-primary" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {tree.nomePopular}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        <span>{new Date(tree.data).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {userTrees.length > 5 && (
                  <p className="text-xs text-muted-foreground text-center">
                    E mais {userTrees.length - 5} registro(s)...
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-muted-foreground text-sm mb-3">
                  Você ainda não registrou nenhuma árvore
                </p>
                <Link href="/registrar">
                  <Button size="sm">Registrar minha primeira árvore</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
