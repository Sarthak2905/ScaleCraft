// Renders ONE form field from a cmsConfig field definition.
// Simple inputs use register(); custom widgets (tags, switch, rating, pickers) use <Controller>
// because they aren't native <input>s.
import { useState } from 'react'
import { Controller } from 'react-hook-form'
import { FiX, FiStar, FiCheck } from 'react-icons/fi'
import { serviceIcons } from '../../../lib/icons'
import { GRADIENTS } from '../../../lib/cmsConfig'
import { inputCls } from './styles'
import ImageUploadField from './ImageUploadField'

const getError = (errors, name) => name.split('.').reduce((e, k) => e?.[k], errors)

// Label + help text + error, with ids wired for screen readers
const Shell = ({ id, label, required, help, error, counter, children }) => (
  <div>
    {label && (
      <div className="flex items-baseline justify-between mb-1.5">
        <label htmlFor={id} className="text-sm font-medium text-slate-300">
          {label} {required && <span className="text-red-400">*</span>}
        </label>
        {counter}
      </div>
    )}
    {children}
    {error ? (
      <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-red-400">{error.message}</p>
    ) : (
      help && <p className="mt-1.5 text-xs text-slate-500">{help}</p>
    )}
  </div>
)

// ---------- custom widgets ----------
const TagsInput = ({ id, value = [], onChange, placeholder, hasError }) => {
  const [draft, setDraft] = useState('')
  const add = () => {
    const parts = draft.split(',').map((s) => s.trim()).filter(Boolean)
    const next = [...value]
    parts.forEach((p) => !next.some((v) => v.toLowerCase() === p.toLowerCase()) && next.push(p))
    onChange(next)
    setDraft('')
  }
  return (
    <div className={`${inputCls(hasError)} flex flex-wrap gap-1.5 items-center !py-2`}>
      {value.map((tag, i) => (
        <span key={tag} className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-xs text-indigo-200">
          {tag}
          <button type="button" aria-label={`Remove ${tag}`} onClick={() => onChange(value.filter((_, j) => j !== i))} className="p-0.5 rounded hover:bg-indigo-500/30">
            <FiX size={12} />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ',') && draft.trim()) {
            e.preventDefault()
            add()
          } else if (e.key === 'Backspace' && !draft && value.length) {
            onChange(value.slice(0, -1))
          }
        }}
        onBlur={() => draft.trim() && add()}
        placeholder={value.length ? '' : placeholder}
        className="flex-1 min-w-[8rem] bg-transparent outline-none text-sm placeholder-slate-500 py-0.5"
      />
    </div>
  )
}

export const Switch = ({ id, checked, onChange, label, disabled }) => (
  <button
    id={id}
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 ${
      checked ? 'bg-indigo-600' : 'bg-slate-700'
    }`}
  >
    <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
  </button>
)

const Rating = ({ value, onChange }) => (
  <div className="flex gap-1" role="radiogroup" aria-label="Rating">
    {[1, 2, 3, 4, 5].map((n) => (
      <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => onChange(n)} className="p-1">
        <FiStar size={22} className={n <= value ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'} />
      </button>
    ))}
  </div>
)

const IconPicker = ({ value, onChange }) => (
  <div className="grid grid-cols-5 sm:grid-cols-10 gap-2" role="radiogroup" aria-label="Icon">
    {Object.entries(serviceIcons).map(([name, Icon]) => (
      <button
        key={name}
        type="button"
        role="radio"
        aria-checked={value === name}
        aria-label={name.replace('Fi', '')}
        title={name.replace('Fi', '')}
        onClick={() => onChange(name)}
        className={`aspect-square rounded-lg flex items-center justify-center border transition ${
          value === name ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-slate-800/70 border-slate-700 text-slate-400 hover:text-white'
        }`}
      >
        <Icon size={18} />
      </button>
    ))}
  </div>
)

const GradientPicker = ({ value, onChange }) => (
  <div className="grid grid-cols-6 gap-2" role="radiogroup" aria-label="Card color">
    {GRADIENTS.map((g) => (
      <button
        key={g}
        type="button"
        role="radio"
        aria-checked={value === g}
        aria-label={g}
        title={g}
        onClick={() => onChange(g)}
        className={`h-10 rounded-lg bg-gradient-to-br ${g} flex items-center justify-center ring-offset-2 ring-offset-slate-900 transition ${value === g ? 'ring-2 ring-white' : 'hover:scale-105'}`}
      >
        {value === g && <FiCheck className="text-white drop-shadow" />}
      </button>
    ))}
  </div>
)

// ---------- the switchboard ----------
const FormField = ({ field: f, form, suggestions = {}, uploads }) => {
  const { register, control, watch, formState: { errors } } = form
  const id = `f-${f.name}`
  const error = getError(errors, f.type === 'image' ? `${f.name}.url` : f.name)
  const aria = { 'aria-invalid': !!error, 'aria-describedby': error ? `${id}-error` : undefined }
  const shell = { id, label: f.label, required: f.required, help: f.help, error }

  switch (f.type) {
    case 'text':
    case 'url': {
      const list = f.suggestions && suggestions[f.suggestions]
      return (
        <Shell {...shell}>
          <input id={id} type={f.type === 'url' ? 'url' : 'text'} placeholder={f.placeholder} maxLength={f.max} list={list ? `${id}-list` : undefined} className={inputCls(error)} {...aria} {...register(f.name)} />
          {list && <datalist id={`${id}-list`}>{list.map((o) => <option key={o} value={o} />)}</datalist>}
        </Shell>
      )
    }
    case 'textarea': {
      const len = watch(f.name)?.length || 0
      return (
        <Shell {...shell} counter={f.max && <span className={`text-xs tabular-nums ${len > f.max ? 'text-red-400' : 'text-slate-500'}`}>{len}/{f.max}</span>}>
          <textarea id={id} rows={f.rows || 3} placeholder={f.placeholder} className={`${inputCls(error)} resize-y`} {...aria} {...register(f.name)} />
        </Shell>
      )
    }
    case 'select':
      return (
        <Shell {...shell}>
          <select id={id} className={inputCls(error)} {...aria} {...register(f.name)}>
            {f.options.map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
          </select>
        </Shell>
      )
    case 'image':
      return (
        <Shell {...shell}>
          <Controller
            control={control}
            name={f.name}
            render={({ field }) => (
              <ImageUploadField id={id} value={field.value} onChange={field.onChange} folder={f.folder} aspect={f.aspect} uploads={uploads} hasError={error} />
            )}
          />
        </Shell>
      )
    case 'switch':
      return (
        <Controller
          control={control}
          name={f.name}
          render={({ field }) => (
            <div className="flex items-center justify-between gap-4 py-1">
              <div>
                <label htmlFor={id} className="text-sm font-medium text-slate-300">{f.label}</label>
                {f.help && <p className="text-xs text-slate-500 mt-0.5">{f.help}</p>}
              </div>
              <Switch id={id} checked={!!field.value} onChange={field.onChange} label={f.label} />
            </div>
          )}
        />
      )
    default: {
      const Widget = { tags: TagsInput, rating: Rating, icon: IconPicker, gradient: GradientPicker }[f.type]
      if (!Widget) return null
      return (
        <Shell {...shell}>
          <Controller
            control={control}
            name={f.name}
            render={({ field }) => <Widget id={id} value={field.value} onChange={field.onChange} placeholder={f.placeholder} hasError={error} />}
          />
        </Shell>
      )
    }
  }
}

export default FormField
