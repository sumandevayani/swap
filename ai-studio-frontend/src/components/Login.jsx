import React, { useState } from 'react'
import { login, getBaseUrl, setBaseUrl } from '../api.js'

export default function Login({ onSuccess }) {
  const [baseUrl, setBaseUrlInput] = useState(getBaseUrl())
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      setBaseUrl(baseUrl)
      await login(username, password)
      onSuccess()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-void px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 mb-6 justify-center">
          <span className="w-2 h-2 rounded-full bg-signal" />
          <span className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
            Studio Console
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-panel border border-hairline rounded-lg p-6 shadow-[0_0_0_1px_rgba(0,0,0,0.2)]"
        >
          <div className="flex justify-between items-end mb-5 pb-4 border-b border-hairline">
            <h1 className="font-display text-xl text-ink">Sign in</h1>
            <span className="font-mono text-[10px] text-muted">MODEL AS-01</span>
          </div>

          <label className="block mb-4">
            <span className="block font-mono text-[11px] tracking-wide text-muted uppercase mb-1">
              Backend URL
            </span>
            <input
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrlInput(e.target.value)}
              placeholder="https://xxxx.ngrok-free.app"
              className="w-full bg-void border border-hairline rounded px-3 py-2 text-ink text-sm font-mono placeholder:text-muted/60 focus:border-signal outline-none"
            />
          </label>

          <label className="block mb-4">
            <span className="block font-mono text-[11px] tracking-wide text-muted uppercase mb-1">
              Username
            </span>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-void border border-hairline rounded px-3 py-2 text-ink text-sm focus:border-signal outline-none"
              autoComplete="username"
            />
          </label>

          <label className="block mb-5">
            <span className="block font-mono text-[11px] tracking-wide text-muted uppercase mb-1">
              Password
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-void border border-hairline rounded px-3 py-2 text-ink text-sm focus:border-signal outline-none"
              autoComplete="current-password"
            />
          </label>

          {error && (
            <p className="text-danger text-sm mb-4 font-mono">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-signal text-void font-display font-semibold rounded py-2.5 hover:brightness-110 active:brightness-95 transition disabled:opacity-50"
          >
            {loading ? 'Connecting…' : 'Enter studio'}
          </button>
        </form>

        <p className="text-center text-muted text-xs mt-4 font-mono">
          Paste today's Colab link above before signing in
        </p>
      </div>
    </div>
  )
}
