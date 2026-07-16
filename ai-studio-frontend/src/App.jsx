import React, { useState } from 'react'
import Login from './components/Login.jsx'
import Sidebar from './components/Sidebar.jsx'
import Header from './components/Header.jsx'
import Settings from './components/Settings.jsx'
import ToolPanel from './components/ToolPanel.jsx'
import { ALL_TOOLS } from './toolsConfig.js'
import { getToken, clearToken } from './api.js'

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!getToken())
  const [activeId, setActiveId] = useState(ALL_TOOLS[0].id)
  const [showSettings, setShowSettings] = useState(false)
  const [statuses, setStatuses] = useState({})

  function updateStatus(id, status) {
    setStatuses((s) => ({ ...s, [id]: status }))
  }

  function handleLogout() {
    clearToken()
    setLoggedIn(false)
  }

  if (!loggedIn) {
    return <Login onSuccess={() => setLoggedIn(true)} />
  }

  return (
    <div className="h-screen flex flex-col bg-void">
      <Header onOpenSettings={() => setShowSettings(true)} onLogout={handleLogout} />
      <div className="flex flex-1 min-h-0">
        <Sidebar activeId={activeId} onSelect={setActiveId} statuses={statuses} />
        <main className="flex-1 overflow-y-auto p-6">
          <ToolPanel toolId={activeId} onStatusChange={updateStatus} />
        </main>
      </div>
      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
    </div>
  )
}
