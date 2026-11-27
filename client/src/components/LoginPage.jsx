import { useState } from 'react'

export default function LoginPage({ onLogin, onRegister, error }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email.trim() || !password || (mode === 'register' && password.length < 8)) return
    if (mode === 'register') onRegister(email.trim(), password)
    else onLogin(email.trim(), password)
  }

  const isRegistering = mode === 'register'

  return (
    <div className="login-screen">
      <div className="login-modal">
        <h2 className="login-title">{isRegistering ? 'Create account' : 'Log in'}</h2>
        <p className="login-subtitle">
          {isRegistering
            ? 'Create an account with your email and a password of at least 8 characters.'
            : 'Sign in with your email and password.'}
        </p>

        <form onSubmit={handleSubmit} className="login-form">
          <input
            type="email"
            className="login-input"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            className="login-input"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={isRegistering ? 8 : undefined}
            autoComplete={isRegistering ? 'new-password' : 'current-password'}
            required
          />
          {isRegistering && <p className="auth-password-hint">Use at least 8 characters.</p>}
          <button
            className="login-continue-btn"
            type="submit"
            disabled={!email.trim() || !password || (isRegistering && password.length < 8)}
          >
            {isRegistering ? 'Create account' : 'Continue'}
          </button>
        </form>

        {error && <div className="login-error" role="alert">⚠️ {error}</div>}
        <button
          className="auth-mode-toggle"
          type="button"
          onClick={() => setMode(isRegistering ? 'login' : 'register')}
        >
          {isRegistering ? 'Already have an account? Log in' : 'New here? Create an account'}
        </button>
      </div>
    </div>
  )
}
