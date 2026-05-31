import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(form)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to login right now')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto max-w-xl rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-[0_22px_60px_rgba(0,0,0,0.16)] backdrop-blur-xl sm:p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <span className="mb-2 inline-flex rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-sky-300">Welcome back</span>
          <h2 className="m-0 text-3xl font-semibold text-slate-50">Login</h2>
        </div>
      </div>
      <form className="grid gap-4" onSubmit={handleSubmit}>
        <label className="grid gap-2">
          <span className="text-sm font-semibold text-slate-200/80">Email</span>
          <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="email" type="email" value={form.email} onChange={updateField} placeholder="you@example.com" required />
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-semibold text-slate-200/80">Password</span>
          <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="password" type="password" value={form.password} onChange={updateField} placeholder="Enter your password" required />
        </label>

        {error ? <p className="m-0 text-sm text-red-300">{error}</p> : null}

        <button className="inline-flex min-h-12 items-center justify-center rounded-2xl border-0 bg-gradient-to-br from-sky-300 to-violet-400 px-4 font-bold text-slate-950 transition disabled:cursor-not-allowed disabled:opacity-70" type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>

        <p className="m-0 text-sm text-slate-200/70">
          New here? <Link className="text-sky-300 underline decoration-sky-300/50 underline-offset-4" to="/register">Create an account</Link>
        </p>
      </form>
    </section>
  )
}