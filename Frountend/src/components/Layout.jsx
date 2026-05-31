import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: 'diamond', exact: true },
  { to: '/dashboard', label: 'Dashboard', icon: 'grid' },
  { to: '/expenses', label: 'Expenses', icon: 'plus' },
  { to: '/income', label: 'Income', icon: 'arrow-up' },
  { to: '/budget', label: 'Budget', icon: 'square' },
  { to: '/reports', label: 'Reports', icon: 'menu' },
  { to: '/tax-calculator', label: 'Tax', icon: 'tax' },
]

export function Layout({ children }) {
  const { isAuthenticated, logout, user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const userInitial = (user?.name || 'User').trim().charAt(0).toUpperCase()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  function handleNavSelect(event) {
    navigate(event.target.value)
  }

  const currentPath =
    NAV_ITEMS.find((item) => (item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to)))?.to || '/'

  return (
    <div className="min-h-screen px-4 py-6 text-slate-100 sm:px-6 lg:px-6">
      <header className="mb-6 flex flex-wrap items-center gap-4 rounded-[28px] border border-white/10 bg-gradient-to-b from-slate-900/95 to-slate-950/80 px-4 py-4 shadow-[0_18px_50px_rgba(0,0,0,0.22)] backdrop-blur-xl sm:px-5 navwide:flex-nowrap navwide:px-6">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-sky-300 to-violet-400 shadow-[0_6px_20px_rgba(140,90,255,0.12)]" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect width="24" height="24" rx="5" fill="url(#g)" />
              <path d="M6 14l3-3 2 2 5-5" stroke="#04101f" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#8fb7ff" />
                  <stop offset="1" stopColor="#a78bfa" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div>
            <p className="text-[0.72rem] font-bold uppercase tracking-[0.18em] text-sky-300">Indian Tax &amp; Expense Planner</p>
            <h1 className="m-0 text-[clamp(1.35rem,2vw,1.85rem)] font-semibold leading-none">Finance dashboard</h1>
          </div>
        </div>
        <div className="hidden min-w-0 flex-1 navwide:flex">
          <div className="flex w-full items-center rounded-[18px] border border-white/10 bg-white/5 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_10px_28px_rgba(2,6,23,0.22)]">
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden xl:overflow-visible">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  className={({ isActive }) =>
                    [
                      'inline-flex flex-none items-center gap-2 rounded-full border px-3.5 py-2 text-[0.85rem] font-semibold tracking-[0.01em] transition duration-150 ease-out xl:flex-1 xl:justify-center',
                      isActive
                        ? 'translate-y-[-1px] border-sky-300/50 bg-gradient-to-br from-sky-300/25 to-violet-400/20 text-slate-950 shadow-[0_10px_28px_rgba(12,20,40,0.28)]'
                        : 'border-white/10 bg-gradient-to-b from-white/5 to-white/3 text-slate-100 hover:-translate-y-px hover:border-sky-300/35 hover:bg-white/6 hover:shadow-[0_10px_24px_rgba(2,6,23,0.18)]',
                    ].join(' ')
                  }
                >
                  <svg className="h-4 w-4 flex-none text-slate-300" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    {item.icon === 'diamond' && <path d="M3 12l9-9 9 9-9 9-9-9z" fill="currentColor" />}
                    {item.icon === 'grid' && <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" fill="currentColor" />}
                    {item.icon === 'plus' && <path d="M12 2v20M2 12h20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />}
                    {item.icon === 'arrow-up' && <path d="M12 3v18M5 10l7-7 7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />}
                    {item.icon === 'square' && <path d="M4 6h16v12H4z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />}
                    {item.icon === 'menu' && <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />}
                    {item.icon === 'tax' && <path d="M12 1v22M5 8h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />}
                  </svg>
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        </div>

        <div className="relative flex w-full max-w-[23rem] min-w-[220px] navwide:hidden">
          <label className="sr-only" htmlFor="main-nav-select">
            Navigate to a page
          </label>
          <select
            id="main-nav-select"
            className="h-12 w-full appearance-none rounded-2xl border border-sky-300/25 bg-slate-950/80 px-4 pr-11 text-[0.92rem] font-medium text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_10px_24px_rgba(2,6,23,0.18)] outline-none transition focus:border-sky-300/50 focus:ring-4 focus:ring-sky-300/10"
            value={currentPath}
            onChange={handleNavSelect}
          >
            {NAV_ITEMS.map((item) => (
              <option key={item.to} value={item.to}>
                {item.label}
              </option>
            ))}
          </select>
          <svg className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <div className="ml-auto flex items-center gap-2 self-start sm:gap-3 navwide:self-center">
          {isAuthenticated ? (
            <>
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-gradient-to-br from-sky-300/12 to-white/5 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_8px_18px_rgba(2,6,23,0.12)]" aria-label={`Signed in as ${user?.name || 'User'}`}>
                <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-gradient-to-br from-sky-300 to-violet-400 text-sm font-extrabold text-slate-950 shadow-[0_8px_18px_rgba(143,183,255,0.18)]" aria-hidden="true">
                  {userInitial}
                </span>
                <span className="grid leading-none">
                  <span className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-slate-300/70">Profile</span>
                  <span className="text-[0.88rem] font-bold text-slate-100">{user?.name || 'User'}</span>
                </span>
              </div>
              <button className="inline-flex min-h-10 items-center justify-center rounded-full border border-sky-300/35 bg-gradient-to-br from-sky-300/18 to-violet-400/18 px-4 text-sm font-medium text-slate-50 transition hover:-translate-y-px hover:shadow-[0_10px_24px_rgba(12,20,40,0.22)]" type="button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="inline-flex min-h-10 items-center justify-center rounded-full border border-sky-300/35 bg-white/5 px-4 text-sm font-medium text-slate-50 transition hover:-translate-y-px hover:bg-white/8" to="/login">
                Login
              </Link>
              <Link className="inline-flex min-h-10 items-center justify-center rounded-full border border-sky-300/35 bg-gradient-to-br from-sky-300/18 to-violet-400/18 px-4 text-sm font-medium text-slate-50 transition hover:-translate-y-px hover:shadow-[0_10px_24px_rgba(12,20,40,0.22)]" to="/register">
                Register
              </Link>
            </>
          )}
        </div>
      </header>
      <main>{children}</main>
    </div>
  )
}