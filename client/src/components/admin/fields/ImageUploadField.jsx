// Image field: drag & drop, click to browse, or paste (Ctrl+V) an image — uploads immediately,
// shows progress, then stores { url, publicId } in the form. "Use a URL instead" for external images.
//
// Uploads happen BEFORE the form is saved, so ResourceForm tracks them (`uploads.track`) and
// deletes any that end up unused (replaced again, removed, or the form is cancelled).
import { useRef, useState } from 'react'
import { FiUploadCloud, FiTrash2, FiRefreshCw, FiLink, FiImage } from 'react-icons/fi'
import { uploadImage, MAX_UPLOAD_MB, ACCEPTED_TYPES } from '../../../api/upload.api'
import { optimizedImage } from '../../../lib/image'
import { getErrorMessage } from '../../../lib/api'
import { inputCls } from './styles'

const validateFile = (file) => {
  if (!ACCEPTED_TYPES.includes(file.type)) return 'Please choose a JPG, PNG, WebP or GIF image.'
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return `That image is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is ${MAX_UPLOAD_MB} MB.`
  return null
}

const ImageUploadField = ({ id, value, onChange, folder = 'misc', aspect = 'square', uploads, hasError }) => {
  const inputRef = useRef(null)
  const [progress, setProgress] = useState(null) // null = idle, 0–100 = uploading
  const [error, setError] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [urlMode, setUrlMode] = useState(false)
  const [broken, setBroken] = useState(false)

  const url = value?.url || ''
  const uploading = progress !== null

  const handleFile = async (file) => {
    if (!file || uploading) return
    const problem = validateFile(file)
    if (problem) return setError(problem)

    setError(null)
    setProgress(0)
    uploads?.start()
    try {
      const img = await uploadImage(file, folder, setProgress)
      uploads?.track(img.publicId)
      setBroken(false)
      onChange({ url: img.url, publicId: img.publicId })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setProgress(null)
      uploads?.finish()
    }
  }

  const box = aspect === 'video' ? 'aspect-video' : 'aspect-square max-w-[11rem]'

  // ---- URL mode (external image link) ----
  if (urlMode) {
    return (
      <div className="space-y-2">
        <input
          id={id}
          type="url"
          autoFocus
          placeholder="https://…"
          value={value?.publicId ? '' : url}
          onChange={(e) => onChange({ url: e.target.value, publicId: '' })}
          className={inputCls(hasError)}
        />
        <button type="button" onClick={() => setUrlMode(false)} className="text-xs text-indigo-400 hover:text-indigo-300">
          ← Upload a file instead
        </button>
      </div>
    )
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0])
          e.target.value = '' // allow picking the same file again
        }}
      />

      {url ? (
        // ---- Has an image: preview + Replace / Remove ----
        <div className="flex gap-4 items-start">
          <div className={`relative ${box} w-full rounded-xl overflow-hidden bg-slate-800 border border-slate-700 ${aspect === 'video' ? 'max-w-xs' : ''}`}>
            {broken ? (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 text-xs gap-1 p-2 text-center">
                <FiImage size={20} /> Preview unavailable
              </div>
            ) : (
              <img src={optimizedImage(url, 480)} alt="" className="w-full h-full object-cover" onError={() => setBroken(true)} />
            )}
            {uploading && <UploadOverlay progress={progress} />}
          </div>
          <div className="flex flex-col gap-2">
            <button type="button" disabled={uploading} onClick={() => inputRef.current?.click()} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs disabled:opacity-50">
              <FiRefreshCw size={13} /> Replace
            </button>
            <button type="button" disabled={uploading} onClick={() => onChange({ url: '', publicId: '' })} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-red-900/60 text-red-300 hover:bg-red-500/10 text-xs disabled:opacity-50">
              <FiTrash2 size={13} /> Remove
            </button>
          </div>
        </div>
      ) : (
        // ---- Empty: drop zone ----
        <div
          id={id}
          role="button"
          tabIndex={0}
          aria-label="Upload image: click, drop a file, or paste"
          onClick={() => !uploading && inputRef.current?.click()}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), inputRef.current?.click())}
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragOver(false)
            handleFile(e.dataTransfer.files?.[0])
          }}
          onPaste={(e) => handleFile([...e.clipboardData.files][0])}
          className={`relative ${box} w-full ${aspect === 'video' ? 'max-w-md' : ''} rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 text-center p-4 cursor-pointer transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            dragOver ? 'border-indigo-400 bg-indigo-500/10' : hasError || error ? 'border-red-500/60' : 'border-slate-700 hover:border-slate-500 bg-slate-800/40'
          }`}
        >
          {uploading ? (
            <UploadOverlay progress={progress} />
          ) : (
            <>
              <FiUploadCloud size={26} className={dragOver ? 'text-indigo-300' : 'text-slate-500'} />
              <p className="text-xs text-slate-300">
                <span className="text-indigo-400 font-medium">Click to upload</span> or drag & drop
              </p>
              <p className="text-[11px] text-slate-500">JPG, PNG, WebP, GIF · max {MAX_UPLOAD_MB} MB</p>
            </>
          )}
        </div>
      )}

      {error && <p role="alert" className="mt-2 text-xs text-red-400">{error}</p>}
      {!url && !uploading && (
        <button type="button" onClick={() => setUrlMode(true)} className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300">
          <FiLink size={12} /> Use an image URL instead
        </button>
      )}
    </div>
  )
}

const UploadOverlay = ({ progress }) => (
  <div className="absolute inset-0 bg-slate-900/80 flex flex-col items-center justify-center gap-2 px-4" role="status" aria-live="polite">
    <p className="text-xs text-slate-300">{progress < 100 ? `Uploading… ${progress}%` : 'Processing…'}</p>
    <div className="w-full max-w-[8rem] h-1.5 rounded-full bg-slate-700 overflow-hidden">
      <div className="h-full bg-indigo-500 transition-all" style={{ width: `${progress}%` }} />
    </div>
  </div>
)

export default ImageUploadField
