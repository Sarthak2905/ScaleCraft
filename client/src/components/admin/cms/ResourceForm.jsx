// Create/edit form for ANY content type, generated from cmsConfig fields.
// The submit button lives in the SlideOver footer, linked with the form's id (form="resource-form").
import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FiAlertCircle } from 'react-icons/fi'
import FormField from '../fields/FormField'
import { buildSchema, buildDefaults, toFormValues, toPayload } from '../../../lib/cmsConfig'
import { useCreateItem, useUpdateItem } from '../../../hooks/useCms'
import { getErrorMessage } from '../../../lib/api'
import { discardUpload } from '../../../api/upload.api'

export const FORM_ID = 'resource-form'

const ResourceForm = ({ resource, config, item, suggestions, onSaved, onDirtyChange, onPendingChange }) => {
  const isEdit = Boolean(item)
  const schema = useMemo(() => buildSchema(config.fields), [config])

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: isEdit ? toFormValues(config.fields, item) : buildDefaults(config.fields),
  })
  const { handleSubmit, setError, formState: { isDirty } } = form

  // ---- Upload bookkeeping ----
  // Images upload as soon as they're picked, before Save. Every upload made in this form is
  // tracked; whatever isn't part of the saved item gets deleted (replaced, removed, or cancelled).
  const sessionUploads = useRef(new Set())
  const saved = useRef(false)
  const [uploading, setUploading] = useState(0)
  const uploads = useMemo(
    () => ({
      track: (publicId) => sessionUploads.current.add(publicId),
      start: () => setUploading((n) => n + 1),
      finish: () => setUploading((n) => n - 1),
    }),
    []
  )
  const imageFieldNames = config.fields.filter((f) => f.type === 'image').map((f) => f.name)
  const cleanupUnused = (keep = []) => {
    sessionUploads.current.forEach((id) => !keep.includes(id) && discardUpload(id))
    sessionUploads.current.clear()
  }
  // Form closed without saving → every upload from this session is unused
  useEffect(() => () => !saved.current && cleanupUnused(), []) // eslint-disable-line react-hooks/exhaustive-deps

  const create = useCreateItem(resource, config.singular)
  const update = useUpdateItem(resource, config.singular)
  const mutation = isEdit ? update : create

  // Tell the parent about unsaved changes / saving state (for the "discard changes?" prompt + button)
  useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange])
  useEffect(() => onPendingChange?.(mutation.isPending || uploading > 0), [mutation.isPending, uploading, onPendingChange])

  const onSubmit = (values) => {
    const body = toPayload(values)
    const options = {
      onSuccess: () => {
        saved.current = true
        cleanupUnused(imageFieldNames.map((n) => values[n]?.publicId)) // keep the ones now in use
        onSaved()
      },
      onError: (err) => {
        // Server validation → put each message under its field (e.g. "image.url")
        const details = err.response?.data?.details
        if (details) Object.entries(details).forEach(([field, message]) => setError(field, { message }))
      },
    }
    if (isEdit) update.mutate({ id: item._id, body }, options)
    else create.mutate(body, options)
  }

  const bannerError = mutation.isError && !mutation.error.response?.data?.details ? getErrorMessage(mutation.error) : null

  return (
    <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {bannerError && (
        <div role="alert" className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-300">
          <FiAlertCircle className="mt-0.5 flex-shrink-0" /> {bannerError}
        </div>
      )}
      {config.fields.map((f) => (
        <FormField key={f.name} field={f} form={form} suggestions={suggestions} uploads={uploads} />
      ))}
    </form>
  )
}

export default ResourceForm
