import React, { useState } from 'react'
import { endpoints } from '../api.js'
import FileField from './FileField.jsx'
import ResultPreview from './ResultPreview.jsx'

const LANGUAGES = [
  { code: 'ta', label: 'Tamil' },
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi' },
  { code: 'te', label: 'Telugu' },
  { code: 'ml', label: 'Malayalam' },
  { code: 'kn', label: 'Kannada' },
  { code: 'fr', label: 'French' },
  { code: 'es', label: 'Spanish' },
]

const TOOL_META = {
  'face-swap': { title: 'Face Swap', tag: 'FX-01', desc: 'Place one face onto a photo or video.' },
  'face-enhance': { title: 'Face Enhancer', tag: 'FX-02', desc: 'Sharpen and clean up a blurry face.' },
  'age-modify': { title: 'Age Modifier', tag: 'FX-03', desc: 'Shift a face younger or older.' },
  'background-remove': { title: 'Background Remover', tag: 'FX-04', desc: 'Cut a subject out from its background.' },
  'voice-translate-clone': { title: 'Translate + Clone', tag: 'VX-01', desc: 'Speak the same words, in another language, in the same voice.' },
  'voice-clone': { title: 'Voice Clone', tag: 'VX-02', desc: 'Say custom text in a cloned voice.' },
  'lip-sync': { title: 'Lip Sync', tag: 'AS-01', desc: 'Match a video\'s lips to a new audio track.' },
  'add-bgm': { title: 'Background Music', tag: 'AS-02', desc: 'Mix music underneath a finished video.' },
  'export-gif': { title: 'GIF Export', tag: 'AS-03', desc: 'Turn a clip into a looping GIF.' },
}

export default function ToolPanel({ toolId, onStatusChange }) {
  const meta = TOOL_META[toolId]
  const [files, setFiles] = useState({})
  const [text, setText] = useState('')
  const [language, setLanguage] = useState('ta')
  const [direction, setDirection] = useState(0)
  const [volume, setVolume] = useState(0.3)
  const [start, setStart] = useState(0)
  const [end, setEnd] = useState(3)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function setFile(key, file) {
    setFiles((f) => ({ ...f, [key]: file }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setResult(null)
    setLoading(true)
    onStatusChange(toolId, 'processing')
    try {
      let res
      switch (toolId) {
        case 'face-swap':
          res = await endpoints.faceSwap(files.source, files.target)
          break
        case 'face-enhance':
          res = await endpoints.faceEnhance(files.target)
          break
        case 'age-modify':
          res = await endpoints.ageModify(files.target, direction)
          break
        case 'background-remove':
          res = await endpoints.backgroundRemove(files.target)
          break
        case 'voice-translate-clone':
          res = await endpoints.voiceTranslateClone(files.audio, language)
          break
        case 'voice-clone':
          res = await endpoints.voiceClone(files.speaker_sample, text, language)
          break
        case 'lip-sync':
          res = await endpoints.lipSync(files.video, files.audio)
          break
        case 'add-bgm':
          res = await endpoints.addBgm(files.video, files.music, volume)
          break
        case 'export-gif':
          res = await endpoints.exportGif(files.video, start, end)
          break
        default:
          throw new Error('Unknown tool')
      }
      setResult(res)
      onStatusChange(toolId, res.success === false ? 'error' : 'done')
    } catch (err) {
      setError(err.message)
      onStatusChange(toolId, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-baseline justify-between mb-1">
        <h2 className="font-display text-2xl text-ink">{meta.title}</h2>
        <span className="font-mono text-[11px] text-muted">{meta.tag}</span>
      </div>
      <p className="text-muted text-sm mb-6">{meta.desc}</p>

      <form onSubmit={handleSubmit} className="bg-panel border border-hairline rounded-lg p-5 space-y-5">
        {toolId === 'face-swap' && (
          <>
            <FileField label="Source face (photo)" accept="image/*" file={files.source} onChange={(f) => setFile('source', f)} />
            <FileField label="Target (photo or video)" accept="image/*,video/*" file={files.target} onChange={(f) => setFile('target', f)} />
          </>
        )}

        {(toolId === 'face-enhance' || toolId === 'background-remove') && (
          <FileField label="Target (photo or video)" accept="image/*,video/*" file={files.target} onChange={(f) => setFile('target', f)} />
        )}

        {toolId === 'age-modify' && (
          <>
            <FileField label="Target photo" accept="image/*" file={files.target} onChange={(f) => setFile('target', f)} />
            <label className="block">
              <span className="block font-mono text-[11px] tracking-wide text-muted uppercase mb-1.5">
                Direction: {direction} ({direction < 0 ? 'younger' : direction > 0 ? 'older' : 'no change'})
              </span>
              <input
                type="range"
                min={-100}
                max={100}
                value={direction}
                onChange={(e) => setDirection(Number(e.target.value))}
                className="w-full accent-signal"
              />
            </label>
          </>
        )}

        {toolId === 'voice-translate-clone' && (
          <>
            <FileField label="Source audio (any language)" accept="audio/*" file={files.audio} onChange={(f) => setFile('audio', f)} />
            <LanguagePicker language={language} setLanguage={setLanguage} />
          </>
        )}

        {toolId === 'voice-clone' && (
          <>
            <FileField label="Voice sample" accept="audio/*" file={files.speaker_sample} onChange={(f) => setFile('speaker_sample', f)} />
            <label className="block">
              <span className="block font-mono text-[11px] tracking-wide text-muted uppercase mb-1.5">Text to speak</span>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={3}
                className="w-full bg-void border border-hairline rounded px-3 py-2 text-ink text-sm focus:border-signal outline-none resize-none"
              />
            </label>
            <LanguagePicker language={language} setLanguage={setLanguage} />
          </>
        )}

        {toolId === 'lip-sync' && (
          <>
            <FileField label="Target video" accept="video/*" file={files.video} onChange={(f) => setFile('video', f)} />
            <FileField label="Audio track" accept="audio/*" file={files.audio} onChange={(f) => setFile('audio', f)} />
          </>
        )}

        {toolId === 'add-bgm' && (
          <>
            <FileField label="Video" accept="video/*" file={files.video} onChange={(f) => setFile('video', f)} />
            <FileField label="Music track" accept="audio/*" file={files.music} onChange={(f) => setFile('music', f)} />
            <label className="block">
              <span className="block font-mono text-[11px] tracking-wide text-muted uppercase mb-1.5">
                Music volume: {Math.round(volume * 100)}%
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full accent-signal"
              />
            </label>
          </>
        )}

        {toolId === 'export-gif' && (
          <>
            <FileField label="Video" accept="video/*" file={files.video} onChange={(f) => setFile('video', f)} />
            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="block font-mono text-[11px] tracking-wide text-muted uppercase mb-1.5">Start (sec)</span>
                <input
                  type="number"
                  value={start}
                  onChange={(e) => setStart(Number(e.target.value))}
                  className="w-full bg-void border border-hairline rounded px-3 py-2 text-ink text-sm focus:border-signal outline-none"
                />
              </label>
              <label className="block">
                <span className="block font-mono text-[11px] tracking-wide text-muted uppercase mb-1.5">End (sec)</span>
                <input
                  type="number"
                  value={end}
                  onChange={(e) => setEnd(Number(e.target.value))}
                  className="w-full bg-void border border-hairline rounded px-3 py-2 text-ink text-sm focus:border-signal outline-none"
                />
              </label>
            </div>
          </>
        )}

        {error && <p className="text-danger text-sm font-mono">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-signal text-void font-display font-semibold rounded py-2.5 hover:brightness-110 active:brightness-95 transition disabled:opacity-50"
        >
          {loading ? 'Processing…' : 'Run'}
        </button>
      </form>

      <ResultPreview result={result} />
    </div>
  )
}

function LanguagePicker({ language, setLanguage }) {
  return (
    <label className="block">
      <span className="block font-mono text-[11px] tracking-wide text-muted uppercase mb-1.5">
        Output language
      </span>
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        className="w-full bg-void border border-hairline rounded px-3 py-2 text-ink text-sm focus:border-signal outline-none"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  )
}
