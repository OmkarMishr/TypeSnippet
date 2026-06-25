import { useState } from 'react'
import { useAuth } from './auth'

export default function AuthModal({ onClose }) {
  const { signIn, signUp, signInWithGoogle, enabled } = useAuth()
  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'signup') {
        await signUp(name.trim(), email.trim(), password)
      } else {
        await signIn(email.trim(), password)
      }
      onClose()
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleGoogle() {
    setError('')
    setBusy(true)
    try {
      await signInWithGoogle()
      onClose()
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-auth" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{mode === 'signup' ? 'Create account' : 'Sign in'}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        {!enabled && (
          <p className="auth-note">
            Firebase isn’t configured yet. Add your keys to <code>.env.local</code>{' '}
            (see <code>.env.example</code>) and restart the dev server to enable
            login and the leaderboard.
          </p>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'signup' && (
            <input
              className="auth-input"
              placeholder="Display name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!enabled || busy}
            />
          )}
          <input
            className="auth-input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={!enabled || busy}
          />
          <input
            className="auth-input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            disabled={!enabled || busy}
          />

          {error && <div className="auth-error">{error}</div>}

          <button className="btn btn-primary auth-submit" disabled={!enabled || busy}>
            {busy ? 'Please wait…' : mode === 'signup' ? 'Sign up' : 'Sign in'}
          </button>
        </form>

        <button
          className="btn btn-google"
          onClick={handleGoogle}
          disabled={!enabled || busy}
        >
          Continue with Google
        </button>

        <div className="auth-switch">
          {mode === 'signup' ? (
            <>Already have an account?{' '}
              <button className="link-btn" onClick={() => setMode('signin')}>Sign in</button>
            </>
          ) : (
            <>New here?{' '}
              <button className="link-btn" onClick={() => setMode('signup')}>Create an account</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function friendlyError(err) {
  const code = err?.code || ''
  if (code.includes('invalid-credential') || code.includes('wrong-password'))
    return 'Incorrect email or password.'
  if (code.includes('email-already-in-use'))
    return 'That email is already registered.'
  if (code.includes('weak-password'))
    return 'Password should be at least 6 characters.'
  if (code.includes('invalid-email'))
    return 'Please enter a valid email address.'
  if (code.includes('popup-closed'))
    return 'Google sign-in was cancelled.'
  return err?.message || 'Something went wrong. Please try again.'
}
