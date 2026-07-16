import React from 'react'
import { TOOL_GROUPS } from '../toolsConfig.js'

const STATUS_COLOR = {
  idle: 'bg-hairline',
  processing: 'bg-signal led-processing',
  done: 'bg-cool',
  error: 'bg-danger',
}

export default function Sidebar({ activeId, onSelect, statuses }) {
  return (
    <nav className="w-64 shrink-0 bg-panel border-r border-hairline h-full overflow-y-auto">
      {TOOL_GROUPS.map((group) => (
        <div key={group.label} className="py-2">
          <div className="px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
            {group.label}
          </div>
          {group.tools.map((tool) => {
            const status = statuses[tool.id] || 'idle'
            const active = activeId === tool.id
            return (
              <button
                key={tool.id}
                onClick={() => onSelect(tool.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left border-l-2 transition ${
                  active
                    ? 'bg-raised border-signal text-ink'
                    : 'border-transparent text-muted hover:bg-raised/60 hover:text-ink'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${STATUS_COLOR[status]}`} />
                <span className="flex-1 text-sm font-body">{tool.name}</span>
                <span className="font-mono text-[10px] text-muted/70">{tool.tag}</span>
              </button>
            )
          })}
        </div>
      ))}
    </nav>
  )
}
