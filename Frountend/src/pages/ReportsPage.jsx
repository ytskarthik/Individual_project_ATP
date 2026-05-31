import { useEffect, useState } from 'react'
import { getTaxHistory } from '../services/resources.js'
import { formatCurrency, formatDate } from '../utils/formatters.js'

export function ReportsPage() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadReports() {
      try {
        const data = await getTaxHistory()
        if (isMounted) {
          setReports(data)
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Unable to load reports')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadReports()

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <section className="grid gap-6">
      <section className="rounded-[28px] border border-white/10 bg-slate-900/75 p-6 shadow-[0_22px_60px_rgba(0,0,0,0.16)] backdrop-blur-xl sm:p-8">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <span className="mb-2 inline-flex rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-sky-300">Exports</span>
            <h2 className="m-0 text-3xl font-semibold text-slate-50">Reports</h2>
          </div>
        </div>
        
        {error ? <p className="m-0 text-sm text-red-300">{error}</p> : null}
        {loading ? <p className="text-slate-200/75">Loading reports...</p> : null}
      </section>

      <section className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)]">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <span className="mb-2 inline-flex rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-sky-300">History</span>
            <h3 className="m-0 text-2xl font-semibold text-slate-50">Saved tax reports</h3>
          </div>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-white/8">
          <table className="min-w-full border-collapse">
            <thead className="bg-white/5">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Regime</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Taxable income</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Total tax</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Deductions</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-300">Date</th>
              </tr>
            </thead>
            <tbody>
              {reports.length ? reports.map((report) => (
                <tr key={report._id} className="border-t border-white/8">
                  <td className="px-4 py-4 text-sm text-slate-100">{report.regime.toUpperCase()}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{formatCurrency(report.taxableIncome)}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{formatCurrency(report.totalTax)}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{formatCurrency(report.deductions)}</td>
                  <td className="px-4 py-4 text-sm text-slate-100">{formatDate(report.createdAt)}</td>
                </tr>
              )) : (
                <tr>
                  <td className="px-4 py-5 text-sm text-slate-200/70" colSpan="5">No reports calculated yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  )
}