import { useEffect, useRef, useState } from 'react'
import { createExpense, deleteExpense, getBudgets, getExpenses, updateExpense } from '../services/resources.js'
import { formatCurrency, formatDate, toDateInputValue } from '../utils/formatters.js'

const defaultCategories = ['Other']

const emptyForm = {
  title: '',
  amount: '',
  category: 'Other',
  date: '',
  paymentMethod: 'UPI',
  notes: '',
}

export function ExpensesPage() {
  const [items, setItems] = useState([])
  const [budgetCategories, setBudgetCategories] = useState(defaultCategories)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [categoryOpen, setCategoryOpen] = useState(false)
  const categoryMenuRef = useRef(null)

  useEffect(() => {
    let isMounted = true

    async function loadExpensesAndBudgets() {
      try {
        const [expenseData, budgetData] = await Promise.all([getExpenses(), getBudgets()])
        if (isMounted) {
          setItems(expenseData)
          setBudgetCategories(Array.from(new Set([...budgetData.map((item) => item.category).filter(Boolean), ...defaultCategories])))
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Unable to load expenses')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadExpensesAndBudgets()

    function handleBudgetUpdate() {
      if (isMounted) {
        loadExpensesAndBudgets()
      }
    }

    window.addEventListener('app:budget-updated', handleBudgetUpdate)

    function handleOutsideClick(event) {
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(event.target)) {
        setCategoryOpen(false)
      }
    }

    window.addEventListener('mousedown', handleOutsideClick)

    return () => {
      isMounted = false
      window.removeEventListener('app:budget-updated', handleBudgetUpdate)
      window.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function chooseCategory(category) {
    setForm((current) => ({ ...current, category }))
    setCategoryOpen(false)
  }

  function startEdit(item) {
    setEditingId(item._id)
    setForm({
      title: item.title || '',
      amount: item.amount ?? '',
      category: item.category || 'Other',
      date: toDateInputValue(item.date),
      paymentMethod: item.paymentMethod || 'UPI',
      notes: item.notes || '',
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
    }

    try {
      if (editingId) {
        await updateExpense(editingId, payload)
      } else {
        await createExpense(payload)
      }

      window.dispatchEvent(new Event('app:expense-updated'))

      const data = await getExpenses()
      setItems(data)
      resetForm()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save expense')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    try {
      await deleteExpense(id)
      setItems((current) => current.filter((item) => item._id !== id))
      window.dispatchEvent(new Event('app:expense-updated'))
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete expense')
    }
  }

  return (
    <section className="grid gap-6">
      <section className="rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-[0_22px_60px_rgba(0,0,0,0.16)] backdrop-blur-xl sm:p-8">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <span className="mb-2 inline-flex rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-sky-300">Tracker</span>
            <h2 className="m-0 text-3xl font-semibold text-slate-50">Expenses</h2>
          </div>
        </div>
       
        {error ? <p className="m-0 text-sm text-red-300">{error}</p> : null}
        {loading ? <p className="text-slate-200/75">Loading expenses...</p> : null}
        <form className="mt-5 rounded-[24px] border border-white/10 bg-white/5 p-5" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="grid gap-2 md:col-span-2">
              <span className="text-sm font-semibold text-slate-200/80">Title</span>
              <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="title" value={form.title} onChange={updateField} placeholder="Groceries" required />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-200/80">Amount</span>
              <input className="min-h-12 rounded-2xl border border-sky-300/25 bg-slate-950/60 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="amount" type="number" min="0" step="0.01" value={form.amount} onChange={updateField} placeholder="1200" required />
            </label>
            <label className="grid gap-2 md:col-span-2">
              <span className="text-sm font-semibold text-slate-200/80">Category</span>
              <div className="relative" ref={categoryMenuRef}>
                <button
                  type="button"
                  className="flex min-h-12 w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 text-left text-slate-50 outline-none transition hover:bg-white/8 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]"
                  onClick={() => setCategoryOpen((current) => !current)}
                  aria-haspopup="listbox"
                  aria-expanded={categoryOpen}
                >
                  <span>{form.category || 'Select category'}</span>
                  <span className={`ml-3 transition ${categoryOpen ? 'rotate-180' : ''}`}>⌄</span>
                </button>
                {categoryOpen ? (
                  <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-950/95 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl">
                    <div className="max-h-64 overflow-auto p-2">
                      {budgetCategories.map((category) => (
                        <button
                          key={category}
                          type="button"
                          className={`flex w-full items-center rounded-xl px-3 py-2 text-left text-sm transition hover:bg-white/8 ${form.category === category ? 'bg-sky-300/15 text-sky-200' : 'text-slate-100'}`}
                          onClick={() => chooseCategory(category)}
                        >
                          {category}
                        </button>
                      ))}
                      {!budgetCategories.includes('Other') ? (
                        <button
                          type="button"
                          className={`mt-1 flex w-full items-center rounded-xl px-3 py-2 text-left text-sm transition hover:bg-white/8 ${form.category === 'Other' ? 'bg-sky-300/15 text-sky-200' : 'text-slate-100'}`}
                          onClick={() => chooseCategory('Other')}
                        >
                          Other
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-200/80">Date</span>
              <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="date" type="date" value={form.date} onChange={updateField} />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-200/80">Payment method</span>
              <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="paymentMethod" value={form.paymentMethod} onChange={updateField} placeholder="UPI" />
            </label>
            <label className="grid gap-2 md:col-span-2">
              <span className="text-sm font-semibold text-slate-200/80">Notes</span>
              <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="notes" value={form.notes} onChange={updateField} placeholder="Optional notes" />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="inline-flex min-h-12 items-center justify-center rounded-2xl border-0 bg-gradient-to-br from-sky-300 to-violet-400 px-4 font-bold text-slate-950 transition disabled:cursor-not-allowed disabled:opacity-70" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update expense' : 'Add expense'}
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
            <h3 className="m-0 text-2xl font-semibold text-slate-50">Expense history</h3>
          </div>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-white/8">
          <table className="min-w-full border-collapse">
            <thead className="bg-white/5">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Title</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Amount</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Category</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Date</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Method</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length ? items.map((item) => (
                <tr key={item._id} className="border-t border-white/8">
                  <td className="px-4 py-4 text-sm text-slate-100">{item.title}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{formatCurrency(item.amount)}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{item.category}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{formatDate(item.date)}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{item.paymentMethod}</td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className="inline-flex min-h-9 items-center justify-center rounded-full border border-white/10 bg-white/5 px-3 text-sm font-medium text-slate-50 transition hover:bg-white/8" onClick={() => startEdit(item)}>Edit</button>
                      <button type="button" className="inline-flex min-h-9 items-center justify-center rounded-full border border-rose-300/30 bg-rose-300/10 px-3 text-sm font-medium text-rose-200 transition hover:bg-rose-300/15" onClick={() => handleDelete(item._id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td className="px-4 py-5 text-sm text-slate-200/70" colSpan="6">No expenses recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  )
}