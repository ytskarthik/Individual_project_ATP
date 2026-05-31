import { useEffect, useState } from 'react'
import { createIncome, deleteIncome, getIncome, updateIncome } from '../services/resources.js'
import { formatCurrency, formatDate, toDateInputValue } from '../utils/formatters.js'

const emptyForm = {
  source: '',
  amount: '',
  date: '',
  taxable: true,
}

export function IncomePage() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadIncome() {
      try {
        const data = await getIncome()
        if (isMounted) {
          setItems(data)
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Unable to load income')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadIncome()

    return () => {
      isMounted = false
    }
  }, [])

  function updateField(event) {
    const { name, type, value, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  function startEdit(item) {
    setEditingId(item._id)
    setForm({
      source: item.source || '',
      amount: item.amount ?? '',
      date: toDateInputValue(item.date),
      taxable: Boolean(item.taxable),
    })
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    const payload = {
      ...form,
      amount: Number(form.amount),
      date: form.date || undefined,
      taxable: Boolean(form.taxable),
    }

    try {
      if (editingId) {
        await updateIncome(editingId, payload)
      } else {
        await createIncome(payload)
      }

      window.dispatchEvent(new Event('app:income-updated'))

      const data = await getIncome()
      setItems(data)
      resetForm()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save income')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    try {
      await deleteIncome(id)
      window.dispatchEvent(new Event('app:income-updated'))
      setItems((current) => current.filter((item) => item._id !== id))
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete income')
    }
  }

  return (
    <section className="grid gap-6">
      <section className="rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-[0_22px_60px_rgba(0,0,0,0.16)] backdrop-blur-xl sm:p-8">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <span className="mb-2 inline-flex rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-sky-300">Sources</span>
            <h2 className="m-0 text-3xl font-semibold text-slate-50">Income</h2>
          </div>
        </div>
       
        {error ? <p className="m-0 text-sm text-red-300">{error}</p> : null}
        {loading ? <p className="text-slate-200/75">Loading income...</p> : null}
        <form className="mt-5 rounded-[24px] border border-white/10 bg-white/5 p-5" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-200/80">Source</span>
              <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="source" value={form.source} onChange={updateField} placeholder="Salary" required />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-200/80">Amount</span>
              <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="amount" type="number" min="0" step="0.01" value={form.amount} onChange={updateField} placeholder="50000" required />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-200/80">Date</span>
              <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="date" type="date" value={form.date} onChange={updateField} />
            </label>
            <label className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 md:col-span-1">
              <span className="text-sm font-semibold text-slate-200/80">Taxable</span>
              <input className="h-5 w-5 accent-sky-400" name="taxable" type="checkbox" checked={form.taxable} onChange={updateField} />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="inline-flex min-h-12 items-center justify-center rounded-2xl border-0 bg-gradient-to-br from-sky-300 to-violet-400 px-4 font-bold text-slate-950 transition disabled:cursor-not-allowed disabled:opacity-70" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update income' : 'Add income'}
            </button>
            {editingId ? (
              <button className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-4 font-medium text-slate-50 transition hover:bg-white/8" type="button" onClick={resetForm}>
                Cancel edit
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)]">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <span className="mb-2 inline-flex rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-sky-300">Saved records</span>
            <h3 className="m-0 text-2xl font-semibold text-slate-50">Income history</h3>
          </div>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-white/8">
          <table className="min-w-full border-collapse">
            <thead className="bg-white/5">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Source</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Amount</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Date</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Taxable</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length ? items.map((item) => (
                <tr key={item._id} className="border-t border-white/8">
                  <td className="px-4 py-4 text-sm text-slate-100">{item.source}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{formatCurrency(item.amount)}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{formatDate(item.date)}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{item.taxable ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className="inline-flex min-h-9 items-center justify-center rounded-full border border-white/10 bg-white/5 px-3 text-sm font-medium text-slate-50 transition hover:bg-white/8" onClick={() => startEdit(item)}>Edit</button>
                      <button type="button" className="inline-flex min-h-9 items-center justify-center rounded-full border border-rose-300/30 bg-rose-300/10 px-3 text-sm font-medium text-rose-200 transition hover:bg-rose-300/15" onClick={() => handleDelete(item._id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td className="px-4 py-5 text-sm text-slate-200/70" colSpan="5">No income recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  )
}