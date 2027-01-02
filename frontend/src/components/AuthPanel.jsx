import { useState } from 'react';
import { apiRequest } from '../lib/api.js';

export default function AuthPanel({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        mode === 'register'
          ? { name: form.name, email: form.email, password: form.password }
          : { email: form.email, password: form.password };

      const result = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      onAuthenticated(result.token, result.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-card">
      <div className="auth-header">
        <span className="eyebrow">Full-Stack Appointment Manager</span>
        <h1>{mode === 'login' ? 'Sign in to your workspace' : 'Create your account'}</h1>
        <p className="subtitle">
          Manage client appointments with JWT-protected REST APIs, live search, status tracking, and MySQL persistence.
        </p>
      </div>

      <div className="auth-tabs" role="tablist">
        <button
          type="button"
          className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
          onClick={() => {
            setMode('login');
            setError(null);
          }}
        >
          Sign In
        </button>
        <button
          type="button"
          className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
          onClick={() => {
            setMode('register');
            setError(null);
          }}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={handleSubmit} className="booking-form">
        {mode === 'register' && (
          <label className="field">
            <span className="field__label">Full Name</span>
            <input
              className="field__input"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Santosh Kumar Yadav"
              required
              minLength={2}
            />
          </label>
        )}

        <label className="field">
          <span className="field__label">Email Address</span>
          <input
            className="field__input"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>

        <label className="field">
          <span className="field__label">Password</span>
          <input
            className="field__input"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimum 6 characters"
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            required
            minLength={6}
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button type="submit" className="submit-btn" disabled={submitting}>
          {submitting
            ? 'Please wait...'
            : mode === 'register'
              ? 'Create Account & Continue'
              : 'Sign In'}
        </button>
      </form>
    </section>
  );
}
