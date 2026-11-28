import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { FiLock, FiMail, FiEye, FiEyeOff, FiAlertCircle, FiArrowLeft } from 'react-icons/fi'
import { useMe, useLogin } from '../../hooks/useAuth'
import { getErrorMessage } from '../../lib/api'
import { FullPageSpinner } from '../../components/admin/ProtectedRoute'

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

// "Session expired" flag set by useSessionExpiryHandler (survives the redirect)
const EXPIRED_KEY = 'sc_session_expired'

const Login = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/admin'
  const [showPassword, setShowPassword] = useState(false)
  // Read during render, clear in an effect. (Clearing inside the useState initializer breaks in
  // React StrictMode, which runs initializers twice in development: the 2nd run sees nothing.)
  const [expired] = useState(() => sessionStorage.getItem(EXPIRED_KEY) === '1')
  useEffect(() => sessionStorage.removeItem(EXPIRED_KEY), [])

  const { data: me, isPending: checking } = useMe()
  const loginMutation = useLogin()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })

  if (checking) return <FullPageSpinner />
  if (me) return <Navigate to={from} replace /> // already logged in

  const onSubmit = (values) =>
    loginMutation.mutate(values, { onSuccess: () => navigate(from, { replace: true }) })

  const input = (hasError) =>
    `w-full bg-slate-800/70 border rounded-xl pl-11 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:border-transparent transition ${
      hasError ? 'border-red-500/70 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
    }`

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gradient">ScaleCraft</h1>
          <p className="text-slate-400 text-sm mt-2">Sign in to the admin panel</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5 backdrop-blur">
          {expired && !loginMutation.isError && (
            <div role="status" className="flex items-start gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-sm text-amber-200">
              <FiAlertCircle className="mt-0.5 flex-shrink-0" /> Your session expired. Please sign in again.
            </div>
          )}
          {loginMutation.isError && (
            <div role="alert" className="flex items-start gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-300">
              <FiAlertCircle className="mt-0.5 flex-shrink-0" /> {getErrorMessage(loginMutation.error)}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">Email</label>
            <div className="relative">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input id="email" type="email" autoComplete="username" autoFocus placeholder="admin@scalecraft.com" className={input(errors.email)} aria-invalid={!!errors.email} {...register('email')} />
            </div>
            {errors.email && <p role="alert" className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">Password</label>
            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="••••••••" className={`${input(errors.password)} pr-11`} aria-invalid={!!errors.password} {...register('password')} />
              <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-300">
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {errors.password && <p role="alert" className="mt-1.5 text-xs text-red-400">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 transition disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {loginMutation.isPending ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Signing in…</> : 'Sign in'}
          </button>
        </form>

        <Link to="/" className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-slate-300">
          <FiArrowLeft size={14} /> Back to website
        </Link>
      </motion.div>
    </div>
  )
}

export default Login
