import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { getBudgets, getExpenses, getIncome, getTaxHistory } from '../services/resources.js'
import { formatCurrency, formatDate } from '../utils/formatters.js'

export function DashboardPage() {
  const { user } = useAuth()
  const [income, setIncome] = useState([])
  const [expenses, setExpenses] = useState([])
  const [budgets, setBudgets] = useState([])
  const [taxReports, setTaxReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadDashboard() {
      try {
        const [incomeData, expenseData, budgetData, taxData] = await Promise.all([
          getIncome(),
          getExpenses(),
          getBudgets(),
          getTaxHistory(),
        ])

        if (!isMounted) {
          return
        }

        setIncome(incomeData)
        setExpenses(expenseData)
        setBudgets(budgetData)
        setTaxReports(taxData)
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Unable to load dashboard data')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadDashboard()

    function handleDataUpdate() {
      if (isMounted) {
        loadDashboard()
      }
    }

    window.addEventListener('app:income-updated', handleDataUpdate)
    window.addEventListener('app:expense-updated', handleDataUpdate)
    window.addEventListener('app:budget-updated', handleDataUpdate)

    return () => {
      isMounted = false
      window.removeEventListener('app:income-updated', handleDataUpdate)
      window.removeEventListener('app:expense-updated', handleDataUpdate)
      window.removeEventListener('app:budget-updated', handleDataUpdate)
    }
  }, [])

  const totalIncome = useMemo(() => income.reduce((sum, item) => sum + Number(item.amount || 0), 0), [income])
  const totalExpenses = useMemo(() => expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0), [expenses])
  const savings = totalIncome - totalExpenses
  const savingsRate = totalIncome > 0 ? Math.round((savings / totalIncome) * 100) : 0
  const latestExpense = expenses[0]
  const latestIncome = income[0]
  const latestTax = taxReports[0]

  return (
    <section className="grid gap-6">
      <section className="rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-[0_22px_60px_rgba(0,0,0,0.16)] backdrop-blur-xl sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="mb-2 inline-flex rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-sky-300">Overview</span>
            <h2 className="m-0 text-3xl font-semibold text-slate-50">{user?.name ? `${user.name}'s Dashboard` : 'Dashboard'}</h2>
          </div>
          <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-slate-200/80">Live summary</span>
        </div>
        {loading ? <p className="text-slate-200/75">Loading live dashboard data...</p> : null}
        {error ? <p className="m-0 text-sm text-red-300">{error}</p> : null}
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
            <p className="text-sm text-slate-200/70">Total income</p>
            <p className="mt-2 text-3xl font-bold text-slate-50">{formatCurrency(totalIncome)}</p>
            <p className="mt-2 text-sm text-sky-300">{income.length} income entries</p>
          </div>
          <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
            <p className="text-sm text-slate-200/70">Total expenses</p>
            <p className="mt-2 text-3xl font-bold text-slate-50">{formatCurrency(totalExpenses)}</p>
            <p className="mt-2 text-sm text-sky-300">{expenses.length} expense entries</p>
          </div>
          <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
            <p className="text-sm text-slate-200/70">Savings snapshot</p>
            <p className="mt-2 text-3xl font-bold text-slate-50">{formatCurrency(savings)}</p>
            <p className="mt-2 text-sm text-sky-300">{savingsRate}% of income saved</p>
          </div>
          <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
            <p className="text-sm text-slate-200/70">Budget plans</p>
            <p className="mt-2 text-3xl font-bold text-slate-50">{budgets.length}</p>
            <p className="mt-2 text-sm text-sky-300">Active categories tracked</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)]">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-300 to-violet-400 text-sm font-bold text-slate-950">A1</div>
          <h3 className="text-lg font-semibold text-slate-50">Latest income</h3>
          <p className="mt-2 text-sm leading-6 text-slate-200/75">{latestIncome ? `${latestIncome.source} · ${formatCurrency(latestIncome.amount)} · ${formatDate(latestIncome.date)}` : 'No income entries yet.'}</p>
        </article>
        <article className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)]">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-300 to-violet-400 text-sm font-bold text-slate-950">B2</div>
          <h3 className="text-lg font-semibold text-slate-50">Latest expense</h3>
          <p className="mt-2 text-sm leading-6 text-slate-200/75">{latestExpense ? `${latestExpense.title} · ${formatCurrency(latestExpense.amount)} · ${formatDate(latestExpense.date)}` : 'No expense entries yet.'}</p>
        </article>
        <article className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)]">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-300 to-violet-400 text-sm font-bold text-slate-950">C3</div>
          <h3 className="text-lg font-semibold text-slate-50">Latest tax result</h3>
          <p className="mt-2 text-sm leading-6 text-slate-200/75">{latestTax ? `${latestTax.regime.toUpperCase()} regime · ${formatCurrency(latestTax.totalTax)}` : 'Run a tax calculation to save a report.'}</p>
        </article>
      </section>
    </section>
  )
}