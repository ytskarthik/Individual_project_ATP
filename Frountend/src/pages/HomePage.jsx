export function HomePage() {
  return (
    <section className="grid gap-6">
      <section className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr] lg:items-stretch">
        <div className="rounded-[28px] border border-white/10 bg-gradient-to-b from-slate-900/90 to-slate-950/80 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.24)] backdrop-blur-xl sm:p-8">
          <div className="max-w-3xl">
            <p className="mb-3 text-[0.8rem] font-bold uppercase tracking-[0.18em] text-sky-300">Smart personal finance</p>
            <h2 className="m-0 text-[clamp(2.5rem,5vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-slate-50">
              Track money, plan tax,
              <span className="block text-sky-300">and stay ahead.</span>
            </h2>
            <p className="mt-4 max-w-[60ch] text-base text-slate-200/80 sm:text-lg">
              A modern Indian Tax & Expense Planner for income tracking, budgeting,
              tax estimates, and report-ready analytics in one clean workspace.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a className="inline-flex min-h-12 items-center justify-center rounded-full bg-gradient-to-br from-sky-300 to-violet-400 px-5 font-semibold text-slate-950 transition hover:-translate-y-px" href="/dashboard">
                Open Dashboard
              </a>
              <a className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 font-semibold text-slate-50 transition hover:-translate-y-px hover:bg-white/8" href="/tax-calculator">
                Try Tax Calculator
              </a>
            </div>
          </div>
        </div>

        <aside className="rounded-[28px] border border-white/10 bg-gradient-to-b from-slate-900/90 to-slate-950/80 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.24)] backdrop-blur-xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-sky-300/90">At a glance</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
              <p className="text-sm text-slate-200/70">Savings rate</p>
              <p className="mt-2 text-3xl font-bold text-slate-50">28%</p>
              <p className="mt-2 text-sm text-sky-300">+4% from last month</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
              <p className="text-sm text-slate-200/70">Tax estimate</p>
              <p className="mt-2 text-3xl font-bold text-slate-50">₹42k</p>
              <p className="mt-2 text-sm text-sky-300">Optimized for new regime</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
              <p className="text-sm text-slate-200/70">Budget used</p>
              <p className="mt-2 text-3xl font-bold text-slate-50">64%</p>
              <p className="mt-2 text-sm text-sky-300">Food and travel are high</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
              <p className="text-sm text-slate-200/70">Reports ready</p>
              <p className="mt-2 text-3xl font-bold text-slate-50">12</p>
              <p className="mt-2 text-sm text-sky-300">Monthly and yearly exports</p>
            </div>
          </div>
        </aside>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)]">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-300 to-violet-400 text-sm font-bold text-slate-950">01</div>
          <h3 className="text-lg font-semibold text-slate-50">Income tracking</h3>
          <p className="mt-2 text-sm leading-6 text-slate-200/75">Log salary, freelance, and investment inflows in one place.</p>
        </article>
        <article className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)]">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-300 to-violet-400 text-sm font-bold text-slate-950">02</div>
          <h3 className="text-lg font-semibold text-slate-50">Expense control</h3>
          <p className="mt-2 text-sm leading-6 text-slate-200/75">Group spending by category and catch overspend early.</p>
        </article>
        <article className="rounded-[24px] border border-white/10 bg-slate-900/75 p-5 shadow-[0_22px_60px_rgba(0,0,0,0.16)]">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-300 to-violet-400 text-sm font-bold text-slate-950">03</div>
          <h3 className="text-lg font-semibold text-slate-50">Tax planning</h3>
          <p className="mt-2 text-sm leading-6 text-slate-200/75">Compare regimes, estimate liability, and prepare reports faster.</p>
        </article>
      </section>
    </section>
  )
}