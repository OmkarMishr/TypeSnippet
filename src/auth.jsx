import { createContext, useContext, useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  signOut as fbSignOut,
} from 'firebase/auth'
import { auth, googleProvider, firebaseEnabled } from './firebase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(firebaseEnabled)

  useEffect(() => {
    if (!firebaseEnabled) return
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
    return unsub
  }, [])

  const value = {
    user,
    loading,
    enabled: firebaseEnabled,
    async signUp(name, email, password) {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      if (name) await updateProfile(cred.user, { displayName: name })
      // Reflect the new display name immediately.
      setUser({ ...cred.user, displayName: name || cred.user.displayName })
      return cred.user
    },
    async signIn(email, password) {
      const cred = await signInWithEmailAndPassword(auth, email, password)
      return cred.user
    },
    async signInWithGoogle() {
      const cred = await signInWithPopup(auth, googleProvider)
      return cred.user
    },
    async signOut() {
      await fbSignOut(auth)
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
