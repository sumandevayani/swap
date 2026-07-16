import React, { useState } from 'react'
import { getBaseUrl, setBaseUrl } from '../api.js'

export default function Settings({ onClose }) {
  const [url, setUrl] = useState(getBaseUrl())
  const [saved, setSaved] = useState(false)

  function handleSave() {
    setBaseUrl(url)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
      <div className="bg-panel border border-hairline rounded-lg w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-5 pb-4 border-b border-hairline">
          <h2 className="font-display text-lg text-ink">Backend link</h2>
          <button onClick={onClose} className="text-muted hover:text-ink text-xl leading-none">
            ×
          </button>
        </div>

        <p className="text-muted text-sm mb-4">
          Your Colab session gives a new link each day. Paste the latest one
          here — no redeploy needed.
        </p>

        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://xxxx.ngrok-free.app"
          className="w-full bg-void border border-hairline rounded px-3 py-2 text-ink text-sm font-mono mb-4 focus:border-signal outline-none"
        />

        <div className="flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded text-sm text-muted hover:text-ink transition"
          >
            Close
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded text-sm bg-signal text-void font-medium hover:brightness-110 transition"
          >
            {saved ? 'Saved ✓' : 'Save link'}
          </button>
        </div>
      </div>
    </div>
  )
}
