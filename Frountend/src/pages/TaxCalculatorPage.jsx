import { useEffect, useState } from 'react'
import { calculateTax, getTaxHistory } from '../services/resources.js'
import { formatCurrency, formatDate } from '../utils/formatters.js'

const emptyForm = {
  annualIncome: '',
  deductions: '',
  regime: 'new',
}

export function TaxCalculatorPage() {
  const [form, setForm] = useState(emptyForm)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadHistory() {
      try {
        const data = await getTaxHistory()
        if (isMounted) {
          setHistory(data)
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Unable to load tax history')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadHistory()

    return () => {
      isMounted = false
    }
  }, [])

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    const payload = {
      annualIncome: Number(form.annualIncome),
      deductions: Number(form.deductions || 0),
      regime: form.regime,
    }

    try {
      const data = await calculateTax(payload)
      setResult(data)
      const historyData = await getTaxHistory()
      setHistory(historyData)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to calculate tax')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="grid gap-6">
      <section className="rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-[0_22px_60px_rgba(0,0,0,0.16)] backdrop-blur-xl sm:p-8">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <span className="mb-2 inline-flex rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-sky-300">Core module</span>
            <h2 className="m-0 text-3xl font-semibold text-slate-50">Tax Calculator</h2>
          </div>
        </div>
        <p className="text-slate-200/75">Old vs new regime calculation tools are connected to the backend now.</p>
        {error ? <p className="m-0 text-sm text-red-300">{error}</p> : null}
        {loading ? <p className="text-slate-200/75">Loading tax history...</p> : null}
        <form className="mt-5 rounded-[24px] border border-white/10 bg-white/5 p-5" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-200/80">Annual income</span>
              <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="annualIncome" type="number" min="0" step="0.01" value={form.annualIncome} onChange={updateField} placeholder="850000" required />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-200/80">Deductions</span>
              <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="deductions" type="number" min="0" step="0.01" value={form.deductions} onChange={updateField} placeholder="150000" />
            </label>
            <label className="grid gap-2 md:col-span-2">
              <span className="text-sm font-semibold text-slate-200/80">Regime</span>
              <select className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="regime" value={form.regime} onChange={updateField}>
                <option value="new">New regime</option>
                <option value="old">Old regime</option>
              </select>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="inline-flex min-h-12 items-center justify-center rounded-2xl border-0 bg-gradient-to-br from-sky-300 to-violet-400 px-4 font-bold text-slate-950 transition disabled:cursor-not-allowed disabled:opacity-70" type="submit" disabled={saving}>
              {saving ? 'Calculating...' : 'Calculate tax'}
            </button>
          </div>
        </form>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {result ? (
          <>
            <div className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)]">
              <h4 className="text-lg font-semibold text-slate-50">Taxable income</h4>
              <p className="mt-2 text-2xl font-bold text-slate-50">{formatCurrency(result.taxableIncome)}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)]">
              <h4 className="text-lg font-semibold text-slate-50">Total tax</h4>
              <p className="mt-2 text-2xl font-bold text-slate-50">{formatCurrency(result.totalTax)}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)]">
              <h4 className="text-lg font-semibold text-slate-50">Cess</h4>
              <p className="mt-2 text-2xl font-bold text-slate-50">{formatCurrency(result.cess)}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)]">
              <h4 className="text-lg font-semibold text-slate-50">Regime</h4>
              <p className="mt-2 text-2xl font-bold text-slate-50">{result.regime.toUpperCase()}</p>
            </div>
          </>
        ) : (
          <div className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)] md:col-span-2 xl:col-span-4">
            <h4 className="text-lg font-semibold text-slate-50">No calculation yet</h4>
            <p className="mt-2 text-sm leading-6 text-slate-200/75">Submit the form above to calculate tax and store a report.</p>
          </div>
        )}
      </section>

      <section className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)]">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <span className="mb-2 inline-flex rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-sky-300">History</span>
            <h3 className="m-0 text-2xl font-semibold text-slate-50">Recent calculations</h3>
          </div>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-white/8">
          <table className="min-w-full border-collapse">
            <thead className="bg-white/5">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Regime</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Income</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Tax</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Deductions</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Date</th>
              </tr>
            </thead>
            <tbody>
              {history.length ? history.map((item) => (
                <tr key={item._id} className="border-t border-white/8">
                  <td className="px-4 py-4 text-sm text-slate-100">{item.regime.toUpperCase()}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{formatCurrency(item.taxableIncome)}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{formatCurrency(item.totalTax)}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{formatCurrency(item.deductions)}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{formatDate(item.createdAt)}</td>
                </tr>
              )) : (
                <tr>
                  <td className="px-4 py-5 text-sm text-slate-200/70" colSpan="5">No calculations saved yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  )
}