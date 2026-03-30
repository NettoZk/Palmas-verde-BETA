'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  updateEmail,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from '@/lib/firebase'

interface AuthContextType {
  user: User | null
  loading: boolean
  isConfigured: boolean
  signUp: (email: string, password: string, name: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signInWithGoogle: () => Promise<void>
  logout: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  updateUserProfile: (name: string, email: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const googleProvider = new GoogleAuthProvider()

// Traduz erros do Firebase para português
function translateFirebaseError(error: { code: string }): string {
  const errorMessages: Record<string, string> = {
    'auth/invalid-api-key': 'Chave da API do Firebase inválida. Verifique as variáveis de ambiente.',
    'auth/configuration-not-found': 'O método de autenticação não está ativado no Firebase Console. Vá em Authentication > Sign-in method e ative Email/Senha e Google.',
    'auth/unauthorized-domain': 'Este domínio não está autorizado no Firebase. Vá em Authentication > Settings > Authorized domains e adicione o domínio.',
    'auth/invalid-credential': 'Email ou senha incorretos.',
    'auth/user-not-found': 'Usuário não encontrado.',
    'auth/wrong-password': 'Senha incorreta.',
    'auth/email-already-in-use': 'Este email já está cadastrado.',
    'auth/weak-password': 'A senha deve ter pelo menos 6 caracteres.',
    'auth/invalid-email': 'Email inválido.',
    'auth/popup-blocked': 'O popup foi bloqueado pelo navegador. Permita popups para este site.',
    'auth/popup-closed-by-user': 'O popup foi fechado antes de completar o login.',
    'auth/cancelled-popup-request': 'Operação cancelada.',
    'auth/network-request-failed': 'Erro de conexão. Verifique sua internet.',
  }
  
  return errorMessages[error.code] || `Erro de autenticação: ${error.code}`
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false)
      return
    }

    // Check for redirect result (for Google sign in on mobile)
    getRedirectResult(auth).then((result) => {
      if (result?.user) {
        setUser(result.user)
      }
    }).catch((error) => {
      console.error('Redirect result error:', error)
    })

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const signUp = async (email: string, password: string, name: string) => {
    if (!auth) throw new Error('Firebase não configurado. Verifique as variáveis de ambiente.')
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const newUser = userCredential.user

      // Update display name in Firebase Auth only
      await updateProfile(newUser, { displayName: name })
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'code' in error) {
        throw new Error(translateFirebaseError(error as { code: string }))
      }
      throw error
    }
  }

  const signIn = async (email: string, password: string) => {
    if (!auth) throw new Error('Firebase não configurado. Verifique as variáveis de ambiente.')
    
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'code' in error) {
        throw new Error(translateFirebaseError(error as { code: string }))
      }
      throw error
    }
  }

  const signInWithGoogle = async () => {
    if (!auth) throw new Error('Firebase não configurado. Verifique as variáveis de ambiente.')
    
    try {
      // Try popup first
      await signInWithPopup(auth, googleProvider)
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'code' in error) {
        const firebaseError = error as { code: string }
        // If popup is blocked or fails, try redirect
        if (firebaseError.code === 'auth/popup-blocked' || firebaseError.code === 'auth/popup-closed-by-user') {
          await signInWithRedirect(auth, googleProvider)
          return
        }
        throw new Error(translateFirebaseError(firebaseError))
      }
      throw error
    }
  }

  const logout = async () => {
    if (!auth) throw new Error('Firebase não configurado.')
    await signOut(auth)
    setUser(null)
  }

  const resetPassword = async (email: string) => {
    if (!auth) throw new Error('Firebase não configurado. Verifique as variáveis de ambiente.')
    
    try {
      await sendPasswordResetEmail(auth, email)
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'code' in error) {
        throw new Error(translateFirebaseError(error as { code: string }))
      }
      throw error
    }
  }

  const updateUserProfile = async (name: string, newEmail: string) => {
    if (!auth || !user) throw new Error('Usuário não autenticado.')

    try {
      await updateProfile(user, { displayName: name })
      
      if (newEmail !== user.email) {
        await updateEmail(user, newEmail)
      }
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'code' in error) {
        throw new Error(translateFirebaseError(error as { code: string }))
      }
      throw error
    }
  }

  const value = {
    user,
    loading,
    isConfigured: isFirebaseConfigured,
    signUp,
    signIn,
    signInWithGoogle,
    logout,
    resetPassword,
    updateUserProfile,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
