import { useState, type FormEvent } from 'react'
import { ApiError, api } from '../api.ts'
import type { User } from '../types.ts'

type Props = {
  mode: 'login' | 'register'
  onSuccess: (user: User) => void
}

export default function AuthPage({ mode, onSuccess }: Props) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    try {
      const result = await api<{ user: User }>(mode === 'login' ? '/api/login' : '/api/register', {
        method: 'POST',
        body: JSON.stringify(
          mode === 'login' ? { email, password } : { name, email, password },
        ),
      })
      onSuccess(result.user)
      window.location.hash = '#/store'
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not save your account.')
    }
  }

  return (
    <main className="narrow">
      <h1>{mode === 'login' ? 'Log in' : 'Create an account'}</h1>
      <form className="form" onSubmit={submit}>
        {mode === 'register' && (
          <label>
            Name
            <input value={name} onChange={(event) => setName(event.target.value)} required />
          </label>
        )}
        <label>
          Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            minLength={8}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error && <p className="status">{error}</p>}
        <button className="primary" type="submit">
          {mode === 'login' ? 'Log in' : 'Create account'}
        </button>
      </form>
      {mode === 'login' ? (
        <p>
          New here? <a href="#/register">Create an account</a>
        </p>
      ) : (
        <p>
          Already have an account? <a href="#/login">Log in</a>
        </p>
      )}
    </main>
  )
}
