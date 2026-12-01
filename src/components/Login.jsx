import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE } from '../lib/api.js';

// Sign in / create account. Both talk to the StudyTop backend, which keeps
// the session in an httpOnly cookie, so the frontend never sees a token.
export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('signin'); // signin | signup
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const path = mode === 'signin' ? '/login' : '/create';
      const body =
        mode === 'signin'
          ? { email, pass: password }
          : { name, email, pass: password };
      const res = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.a === 'n' || data.error) {
        setError(
          mode === 'signin'
            ? 'Those details did not match an account. Check them and try again.'
            : 'That account could not be created. The email may already be registered.',
        );
        return;
      }
      navigate('/');
    } catch {
      setError('The server did not respond. Please try again in a moment.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page page--narrow">
      <div className="auth-card">
        <p className="wordmark wordmark--center">
          Study<span>Top</span>
        </p>
        <h1 className="auth-title">
          {mode === 'signin' ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="muted auth-sub">
          {mode === 'signin'
            ? 'Sign in to keep your account, request certificates and use the admin tools.'
            : 'Create an account to request certificates and use the admin tools.'}
        </p>

        <div className="auth-tabs" role="tablist" aria-label="Account actions">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            className={mode === 'signin' ? 'active' : ''}
            onClick={() => {
              setMode('signin');
              setError('');
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={mode === 'signup' ? 'active' : ''}
            onClick={() => {
              setMode('signup');
              setError('');
            }}
          >
            Create account
          </button>
        </div>

        <form className="auth-form" onSubmit={submit}>
          {mode === 'signup' && (
            <label>
              <span>Full name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                autoComplete="name"
                required
              />
            </label>
          )}
          <label>
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>
          <label>
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              required
            />
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button className="btn btn--primary btn--large btn--block" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className="muted auth-foot">
          You can browse every course without an account — signing in just
          keeps your own stuff together.{' '}
          <Link to="/">Browse as a guest →</Link>
        </p>
      </div>
    </main>
  );
}
