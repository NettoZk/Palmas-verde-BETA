'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { Leaf } from 'lucide-react'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, isConfigured } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mb-4 animate-pulse">
          <Leaf className="w-8 h-8 text-primary-foreground" />
        </div>
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    )
  }

  if (!isConfigured) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
        <div className="w-16 h-16 bg-destructive/20 rounded-full flex items-center justify-center mb-4">
          <Leaf className="w-8 h-8 text-destructive" />
        </div>
        <h1 className="text-lg font-semibold text-foreground mb-2">Firebase não configurado</h1>
        <p className="text-muted-foreground text-center text-sm max-w-md">
          Configure as variáveis de ambiente do Firebase para usar o aplicativo.
        </p>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return <>{children}</>
}
