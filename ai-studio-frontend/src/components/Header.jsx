import React, { useEffect, useState } from 'react'
import { checkConnection, getBaseUrl } from '../api.js'

function formatElapsed(startTime) {
  const secs = Math.floor((Date.now() - startTime) / 1000)
  const h = String(Math.floor(secs / 3600)).padStart(2, '0')
  const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0')
  const s = String(secs % 60).padStart(2, '0')
  return `${h}:${m}:${s}`
}

export default function Header({ onOpenSettings, onLogout }) {
  const [connected, setConnected] = useState(null)
  const [startTime] = useState(Date.now())
  const [elapsed, setElapsed] = useState('00:00:00')

  useEffect(() => {
    const check = () => checkConnection().then(setConnected)
    check()
    const connInterval = setInterval(check, 30000)
    const clockInterval = setInterval(() => setElapsed(formatElapsed(startTime)), 1000)
    return () => {
      clearInterval(connInterval)
      clearInterval(clockInterval)
    }
  }, [startTime])

  return (
    <header className="h-14 shrink-0 bg-panel border-b border-hairline flex items-center justify-between px-5">
      <div className="flex items-center gap-3">
        <span className="font-display font-semibold text-ink tracking-tight">Studio</span>
        <span className="font-mono text-[10px] text-muted uppercase tracking-widest hidden sm:inline">
          Personal AI Console
        </span>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2 font-mono text-xs text-muted">
          <span
            className={`w-2 h-2 rounded-full ${
              connected === null ? 'bg-hairline' : connected ? 'bg-cool' : 'bg-danger'
            }`}
          />
          <span className="hidden sm:inline">
            {connected === null ? 'CHECKING' : connected ? 'LINKED' : 'OFFLINE'}
          </span>
          <span className="text-ink">{elapsed}</span>
        </div>
        <button
          onClick={onOpenSettings}
          className="font-mono text-[11px] text-muted hover:text-ink transition uppercase tracking-wide"
        >
          Settings
        </button>
        <button
          onClick={onLogout}
          className="font-mono text-[11px] text-muted hover:text-danger transition uppercase tracking-wide"
        >
          Sign out
        </button>
      </div>
    </header>
  )
}
