import { useEffect, useMemo, useState } from 'react'
import { createBudget, deleteBudget, getBudgets, getIncome } from '../services/resources.js'
import { formatCurrency, formatDate } from '../utils/formatters.js'

function getCurrentMonthValue() {
  return new Date().toISOString().slice(0, 7)
}

const emptyForm = {
  category: '',
  limit: '',
  month: getCurrentMonthValue(),
}


export function BudgetPage() {
  const [items, setItems] = useState([])
  const [incomeItems, setIncomeItems] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState('')
  const [error, setError] = useState('')

  const totalIncome = useMemo(
    () => incomeItems.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [incomeItems],
  )

  const currentMonth = getCurrentMonthValue()
  const activeMonth = form.month || currentMonth

  const totalBudgetSpent = useMemo(
    () => items
      .filter((item) => !activeMonth || item.month === activeMonth)
      .reduce((sum, item) => sum + Number(item.spent || 0), 0),
    [items, activeMonth],
  )

  const groupedBudgets = useMemo(() => {
    const list = items.filter((item) => !activeMonth || item.month === activeMonth)
    const map = new Map()

    list.forEach((item) => {
      const category = item.category || 'Other'
      const month = item.month || ''
      const key = `${category}||${month}`

      const existing = map.get(key) || { category, month, totalLimit: 0, totalSpent: 0, budgets: [] }
      existing.totalLimit += Number(item.limit || 0)
      existing.totalSpent += Number(item.spent || 0)
      existing.budgets.push(item)
      map.set(key, existing)
    })

    return Array.from(map.values())
  }, [items, activeMonth])

  const remainingIncome = Math.max(0, totalIncome - totalBudgetSpent)
  const noRemainingBalance = remainingIncome <= 0
  const isNoBalanceError = error.toLowerCase().includes('no remaining balance')

  async function loadBudgets() {
    try {
      const [budgetData, incomeData] = await Promise.all([getBudgets(), getIncome()])
      setItems(budgetData)
      setIncomeItems(incomeData)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load budgets')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let isMounted = true

    loadBudgets()

    function handleIncomeUpdate() {
      if (isMounted) {
        loadBudgets()
      }
    }

    function handleExpenseUpdate() {
      if (isMounted) {
        loadBudgets()
      }
    }

    function handleBudgetUpdate() {
      if (isMounted) {
        loadBudgets()
      }
    }

    window.addEventListener('app:income-updated', handleIncomeUpdate)
    window.addEventListener('app:expense-updated', handleExpenseUpdate)
    window.addEventListener('app:budget-updated', handleBudgetUpdate)

    return () => {
      isMounted = false
      window.removeEventListener('app:income-updated', handleIncomeUpdate)
      window.removeEventListener('app:expense-updated', handleExpenseUpdate)
      window.removeEventListener('app:budget-updated', handleBudgetUpdate)
    }
  }, [])

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    if (form.month && form.month < currentMonth) {
      setError('Please select the current month or a future month')
      setSaving(false)
      return
    }

    const payload = {
      ...form,
      limit: Number(form.limit),
    }

    try {
      await createBudget(payload)
      window.dispatchEvent(new Event('app:budget-updated'))
      const [budgetData, incomeData] = await Promise.all([getBudgets(), getIncome()])
      setItems(budgetData)
      setIncomeItems(incomeData)
      setForm(emptyForm)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save budget')
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteBudget(id) {
    const shouldDelete = window.confirm('Delete this budget? This will remove the budget entry only.')

    if (!shouldDelete) {
      return
    }

    setDeletingId(id)
    setError('')

    try {
      await deleteBudget(id)
      window.dispatchEvent(new Event('app:budget-updated'))
      const [budgetData, incomeData] = await Promise.all([getBudgets(), getIncome()])
      setItems(budgetData)
      setIncomeItems(incomeData)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete budget')
    } finally {
      setDeletingId('')
    }
  }

  return (
    <section className="grid gap-6">
      <section className="rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-[0_22px_60px_rgba(0,0,0,0.16)] backdrop-blur-xl sm:p-8">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <span className="mb-2 inline-flex rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-sky-300">Planning</span>
            <h2 className="m-0 text-3xl font-semibold text-slate-50">Budget</h2>
          </div>
        </div>
        
        {noRemainingBalance ? (
          <div className="mt-4 rounded-[22px] border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-rose-100 shadow-[0_12px_30px_rgba(127,29,29,0.25)]" role="alert" aria-live="polite">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-8 w-8 flex-none items-center justify-center rounded-full bg-rose-400/25 text-lg font-bold">!</span>
              <div>
                <p className="m-0 text-sm font-bold uppercase tracking-[0.14em] text-rose-100">No remaining budget balance</p>
                <p className="m-0 mt-1 text-sm text-rose-100/90">Your available budget is ${'0'}. Add more income before creating a new budget.</p>
              </div>
            </div>
          </div>
        ) : null}
        {error ? (
          <p className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${isNoBalanceError ? 'border-rose-400/40 bg-rose-500/15 text-rose-100' : 'border-red-400/20 bg-red-500/10 text-red-200'}`} role="alert">
            {error}
          </p>
        ) : null}
        {loading ? <p className="text-slate-200/75">Loading budgets...</p> : null}
        <form className="mt-5 rounded-[24px] border border-white/10 bg-white/5 p-5" onSubmit={handleSubmit}>
          <div className="mb-4 grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
              <p className="text-sm text-slate-200/70">Total income</p>
              <p className="mt-2 text-2xl font-bold text-slate-50">{formatCurrency(totalIncome)}</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
              <p className="text-sm text-slate-200/70">Budget spent</p>
              <p className="mt-2 text-2xl font-bold text-slate-50">{formatCurrency(totalBudgetSpent)}</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
              <p className="text-sm text-slate-200/70">Remaining income</p>
              <p className="mt-2 text-2xl font-bold text-slate-50">{formatCurrency(remainingIncome)}</p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-200/80">Category</span>
              <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="category" value={form.category} onChange={updateField} placeholder="Food" required />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-200/80">Budget amount</span>
              <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition placeholder:text-slate-400 focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="limit" type="number" min="0" step="0.01" value={form.limit} onChange={updateField} placeholder="6000" required />
              <span className="text-xs text-slate-400">You can allocate a new budget as long as income remains after actual spending.</span>
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-200/80">Month</span>
              <input className="min-h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-slate-50 outline-none transition focus:border-sky-300/50 focus:shadow-[0_0_0_4px_rgba(143,183,255,0.12)]" name="month" type="month" min={currentMonth} value={form.month} onChange={updateField} />
              <span className="text-xs text-slate-400">Current month: {currentMonth}</span>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="inline-flex min-h-12 items-center justify-center rounded-2xl border-0 bg-gradient-to-br from-sky-300 to-violet-400 px-4 font-bold text-slate-950 transition disabled:cursor-not-allowed disabled:opacity-70" type="submit" disabled={saving || noRemainingBalance}>
              {saving ? 'Saving...' : 'Save budget'}
            </button>
          </div>
        </form>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {groupedBudgets.length ? groupedBudgets.map((group) => (
          <div className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)]" key={`${group.category}-${group.month}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-lg font-semibold text-slate-50">{group.category}</h4>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-400">{group.month || 'No month set'}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="inline-flex min-h-9 items-center justify-center rounded-full border border-rose-300/30 bg-rose-300/10 px-3 text-sm font-medium text-rose-200 transition hover:bg-rose-300/15 disabled:cursor-not-allowed disabled:opacity-60"
                  onClick={() => {
                    // If there is a single underlying budget, delete it directly; otherwise prompt selection
                    if (group.budgets.length === 1) {
                      handleDeleteBudget(group.budgets[0]._id)
                    } else {
                      // ask user which to delete
                      const chosen = window.prompt('Multiple budgets exist for this category/month. Enter the ID of the budget to delete:\n' + group.budgets.map(b => `${b._id} — ${formatCurrency(b.limit)} (${formatDate(b.createdAt)})`).join('\n'))
                      if (chosen) handleDeleteBudget(chosen)
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-200/75">{formatCurrency(group.totalSpent)} spent from {formatCurrency(group.totalLimit)} planned{group.month ? ` for ${group.month}` : ''}.</p>
            <div className="mt-3 space-y-2">
              {group.budgets.map((b) => (
                <div key={b._id} className="flex items-center justify-between rounded-xl border border-white/6 bg-white/3 px-3 py-2">
                  <div>
                    <div className="text-sm font-medium text-slate-50">{formatCurrency(b.limit)}</div>
                    <div className="text-xs text-slate-400">Updated {formatDate(b.createdAt)}</div>
                  </div>
                  <div className="text-sm text-slate-200">Spent {formatCurrency(b.spent)}</div>
                </div>
              ))}
            </div>
          </div>
        )) : (
          <div className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)] md:col-span-2 xl:col-span-3">
            <h4 className="text-lg font-semibold text-slate-50">No budgets yet</h4>
            <p className="mt-2 text-sm leading-6 text-slate-200/75">Create your first budget using the form above.</p>
          </div>
        )}
      </section>
    </section>
  )
}