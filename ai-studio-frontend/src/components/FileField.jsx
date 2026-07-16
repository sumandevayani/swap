import React, { useRef, useState } from 'react'

export default function FileField({ label, accept, file, onChange }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  function handleDrop(e) {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files?.[0]) onChange(e.dataTransfer.files[0])
  }

  return (
    <div>
      <span className="block font-mono text-[11px] tracking-wide text-muted uppercase mb-1.5">
        {label}
      </span>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`cursor-pointer rounded border border-dashed px-4 py-6 text-center transition ${
          dragOver ? 'border-signal bg-raised' : 'border-hairline hover:border-muted'
        }`}
      >
        {file ? (
          <p className="text-ink text-sm font-mono truncate">{file.name}</p>
        ) : (
          <p className="text-muted text-sm">Drop file, or click to browse</p>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => e.target.files?.[0] && onChange(e.target.files[0])}
        />
      </div>
    </div>
  )
}
