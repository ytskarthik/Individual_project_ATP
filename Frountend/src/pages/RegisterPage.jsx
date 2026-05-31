import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export function RegisterPage() {
  const navigate = useNavigate()
  const { login, register } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({ name: '', email: '', password: '' })
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setFieldErrors((current) => ({ ...current, [name]: '' }))
    setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const nextFieldErrors = { name: '', email: '', password: '' }

    const normalizedName = form.name.trim()
    const normalizedEmail = form.email.trim().toLowerCase()
    const normalizedPassword = String(form.password || '')

    if (!normalizedName) {
      nextFieldErrors.name = 'Please enter your name'
    }

    if (!normalizedEmail) {
      nextFieldErrors.email = 'Please enter your email'
    }

    if (normalizedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextFieldErrors.email = 'Please enter a valid email address'
    }

    if (!normalizedPassword) {
      nextFieldErrors.password = 'Please enter your password'
    }

    if (/^\d/.test(normalizedName)) {
      nextFieldErrors.name = 'Name cannot start with a number'
    }

    if (/^\d/.test(normalizedEmail)) {
      nextFieldErrors.email = 'Email cannot start with a number'
    }

    if (normalizedName.length < 2) {
      nextFieldErrors.name = 'Name must be at least 2 characters'
    }

    if (normalizedPassword.length > 0 && normalizedPassword.length < 6) {
      nextFieldErrors.password = 'Password must be at least 6 characters'
    }

    if (nextFieldErrors.name || nextFieldErrors.email || nextFieldErrors.password) {
      setFieldErrors(nextFieldErrors)
      return
    }

    setFieldErrors({ name: '', email: '', password: '' })
    setLoading(true)

    try {
      await register({ ...form, name: normalizedName, email: normalizedEmail, password: normalizedPassword })
      await login({ email: normalizedEmail, password: normalizedPassword })
      navigate('/dashboard')
    } catch (err) {
      const message = err.response?.data?.message || 'Unable to create account right now'

      if (/name/i.test(message)) {
        setFieldErrors((current) => ({ ...current, name: message }))
      } else if (/email|user already exists/i.test(message)) {
        setFieldErrors((current) => ({ ...current, email: message }))
      } else if (/password/i.test(message)) {
        setFieldErrors((current) => ({ ...current, password: message }))
      } else {
        setFormError(message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto max-w-xl rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-[0_22px_60px_rgba(0,0,0,0.16)] backdrop-blur-xl sm:p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <span className="mb-2 inline-flex rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-sky-300">Get started</span>
          <h2 className="m-0 text-3xl font-semibold text-slate-50">Register</h2>
        </div>
      </div>
      <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
        <label className="grid gap-2">
          <span className="text-sm font-semibold text-slate-200/80">Name</span>
          <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="name" type="text" value={form.name} onChange={updateField} placeholder="Your full name" required />
          {fieldErrors.name ? <p className="m-0 text-sm text-red-300">{fieldErrors.name}</p> : null}
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-semibold text-slate-200/80">Email</span>
          <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="email" type="email" value={form.email} onChange={updateField} placeholder="you@example.com" required />
          {fieldErrors.email ? <p className="m-0 text-sm text-red-300">{fieldErrors.email}</p> : null}
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-semibold text-slate-200/80">Password</span>
          <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="password" type="password" value={form.password} onChange={updateField} placeholder="Create a password" required />
          {fieldErrors.password ? <p className="m-0 text-sm text-red-300">{fieldErrors.password}</p> : null}
        </label>

        {formError ? <p className="m-0 text-sm text-red-300">{formError}</p> : null}

        <button className="inline-flex min-h-12 items-center justify-center rounded-2xl border-0 bg-gradient-to-br from-sky-300 to-violet-400 px-4 font-bold text-slate-950 transition disabled:cursor-not-allowed disabled:opacity-70" type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Create account'}
        </button>

        <p className="m-0 text-sm text-slate-200/70">
          Already have an account? <Link className="text-sky-300 underline decoration-sky-300/50 underline-offset-4" to="/login">Login here</Link>
        </p>
      </form>
    </section>
  )
}