// Profile info + change password (uses PATCH /api/auth/change-password from Phase 2)
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FiCheckCircle, FiAlertCircle } from 'react-icons/fi'
import PageHeader from '../../components/admin/PageHeader'
import { useMe, useChangePassword } from '../../hooks/useAuth'
import { getErrorMessage } from '../../lib/api'
import { formatDateTime } from '../../lib/format'

// Same rules as the server's changePasswordSchema, plus "confirm" (client-only)
const schema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'At least 8 characters')
      .max(72, 'At most 72 characters')
      .regex(/[A-Za-z]/, 'Must contain a letter')
      .regex(/[0-9]/, 'Must contain a number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, { path: ['confirmPassword'], message: "Passwords don't match" })
  .refine((d) => d.newPassword !== d.currentPassword, { path: ['newPassword'], message: 'Must be different from the current password' })

const Account = () => {
  const { data: admin } = useMe()
  const mutation = useChangePassword()
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' } })

  const onSubmit = ({ currentPassword, newPassword }) =>
    mutation.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => reset(),
        onError: (err) => {
          const details = err.response?.data?.details
          if (details) Object.entries(details).forEach(([f, message]) => setError(f, { message }))
        },
      }
    )

  const input = (e) =>
    `w-full bg-slate-800/70 border rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:border-transparent ${e ? 'border-red-500/70 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'}`

  const fields = [
    { name: 'currentPassword', label: 'Current password', auto: 'current-password' },
    { name: 'newPassword', label: 'New password', auto: 'new-password', hint: '8+ characters, with a letter and a number' },
    { name: 'confirmPassword', label: 'Confirm new password', auto: 'new-password' },
  ]

  return (
    <div className="max-w-2xl">
      <PageHeader title="My Account" description="Your admin profile and password." />

      <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 mb-6">
        <h2 className="font-semibold mb-4">Profile</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {[
            ['Name', admin?.name],
            ['Email', admin?.email],
            ['Role', admin?.role],
            ['Last login', admin?.lastLoginAt ? formatDateTime(admin.lastLoginAt) : '—'],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-slate-500 text-xs mb-1">{k}</dt>
              <dd className={k === 'Role' ? 'capitalize' : 'break-all'}>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="font-semibold">Change password</h2>
          <p className="text-xs text-slate-500 mt-1">Other devices will be signed out. This one stays signed in.</p>
        </div>

        {mutation.isSuccess && (
          <div role="status" className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-300">
            <FiCheckCircle /> Password changed.
          </div>
        )}
        {mutation.isError && !mutation.error.response?.data?.details && (
          <div role="alert" className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-300">
            <FiAlertCircle /> {getErrorMessage(mutation.error)}
          </div>
        )}

        {fields.map(({ name, label, auto, hint }) => (
          <div key={name}>
            <label htmlFor={name} className="block text-sm text-slate-300 mb-1.5">{label}</label>
            <input id={name} type="password" autoComplete={auto} className={input(errors[name])} aria-invalid={!!errors[name]} {...register(name)} />
            {errors[name] ? <p role="alert" className="mt-1 text-xs text-red-400">{errors[name].message}</p> : hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
          </div>
        ))}

        <button type="submit" disabled={mutation.isPending} className="px-5 py-2.5 rounded-xl font-medium bg-indigo-600 hover:bg-indigo-500 transition disabled:opacity-70">
          {mutation.isPending ? 'Saving…' : 'Update password'}
        </button>
      </form>
    </div>
  )
}

export default Account
