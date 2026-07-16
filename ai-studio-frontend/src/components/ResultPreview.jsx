import React from 'react'
import { resolveFileUrl } from '../api.js'

export default function ResultPreview({ result }) {
  if (!result) return null

  const path = result.output_path || result.output_audio_path
  const fileUrl = path ? resolveFileUrl(path) : null
  const isVideo = /\.(mp4|mov|webm|gif)$/i.test(path || '')
  const isAudio = /\.(wav|mp3)$/i.test(path || '')
  const isImage = /\.(png|jpg|jpeg)$/i.test(path || '')

  return (
    <div className="mt-6 pt-5 border-t border-hairline">
      <div className="flex items-center gap-2 mb-3">
        <span className="w-1.5 h-1.5 rounded-full bg-cool" />
        <span className="font-mono text-[11px] tracking-wide text-muted uppercase">Output</span>
      </div>

      {result.translated_text && (
        <div className="mb-4 space-y-2 font-mono text-sm">
          <p className="text-muted">
            <span className="text-ink/70">Detected:</span> {result.detected_language} — "{result.original_text}"
          </p>
          <p className="text-ink">
            <span className="text-muted">Translated:</span> {result.translated_text}
          </p>
        </div>
      )}

      {fileUrl && isImage && (
        <img src={fileUrl} alt="Result" className="max-w-full rounded border border-hairline" />
      )}
      {fileUrl && isVideo && (
        <video src={fileUrl} controls className="max-w-full rounded border border-hairline" />
      )}
      {fileUrl && isAudio && <audio src={fileUrl} controls className="w-full" />}

      {fileUrl && (
        <a
          href={fileUrl}
          download
          className="inline-block mt-3 font-mono text-xs text-cool hover:text-ink transition uppercase tracking-wide"
        >
          Download file
        </a>
      )}

      {result.log && (
        <details className="mt-3">
          <summary className="font-mono text-[11px] text-muted cursor-pointer uppercase tracking-wide">
            Log
          </summary>
          <pre className="mt-2 text-[11px] text-muted whitespace-pre-wrap max-h-40 overflow-y-auto">
            {result.log}
          </pre>
        </details>
      )}
    </div>
  )
}
