import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  DollarSign,
  Film,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Popcorn,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Ticket,
  TrendingUp,
  X,
} from 'lucide-react'
import { useCinema } from '../context/CinemaContext'
import { BrandLogo } from '../components/Navbar'
import AdminLoginGate from '../components/admin/AdminLoginGate'
import AdminMoviesTab from '../components/admin/AdminMoviesTab'
import AdminBookingsTab from '../components/admin/AdminBookingsTab'
import AdminCinemasTab from '../components/admin/AdminCinemasTab'
import AdminFnbTab from '../components/admin/AdminFnbTab'
import AdminPromosTab from '../components/admin/AdminPromosTab'
import AdminSecurityTab from '../components/admin/AdminSecurityTab'
import AdminSettingsTab from '../components/admin/AdminSettingsTab'

const NAV_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'movies', label: 'Movies', icon: Film },
  { id: 'bookings', label: 'Bookings', icon: Ticket },
  { id: 'cinemas', label: 'Cinemas & Halls', icon: Building2 },
  { id: 'fnb', label: 'F&B Menu', icon: Popcorn },
  { id: 'promos', label: 'Promotions', icon: Tag },
  { id: 'security', label: 'Security & Audit', icon: ShieldAlert },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export default function AdminPage() {
  const {
    adminReady,
    isAdmin,
    adminUser,
    admin2fa,
    sessionSecondsLeft,
    auditLogs,
    logoutAdmin,
    movies,
    cinemas,
    fnbItems,
    promotions,
    allBookings,
  } = useCinema()

  const [activeTab, setActiveTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toast, setToast] = useState(null)

  const notify = (message) => {
    setToast(message)
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev))
    }, 3200)
  }

  const metrics = useMemo(() => {
    const activeBookings = allBookings.filter((b) => b.status !== 'cancelled')
    const totalRevenue = activeBookings.reduce((sum, b) => sum + Number(b.total || 0), 0)
    const ticketRevenue = activeBookings
      .filter((b) => b.type !== 'fnb')
      .reduce((sum, b) => sum + Number(b.total || 0), 0)
    const fnbRevenue = activeBookings
      .filter((b) => b.type === 'fnb')
      .reduce((sum, b) => sum + Number(b.total || 0), 0)
    const seatsSold = activeBookings.reduce((sum, b) => sum + (b.seats?.length || 0), 0)
    const upcomingCount = allBookings.filter((b) => b.status === 'upcoming').length
    const nowShowingCount = movies.filter((m) => m.status === 'now_showing').length
    const comingSoonCount = movies.filter((m) => m.status === 'coming_soon').length
    const totalHalls = cinemas.reduce((sum, c) => sum + (c.hallsCount || 0), 0)

    // Revenue by branch
    const branchMap = {}
    for (const c of cinemas) {
      branchMap[c.name] = { name: c.name, revenue: 0, count: 0 }
    }
    for (const b of activeBookings) {
      const key = b.cinemaName || 'Other'
      if (!branchMap[key]) branchMap[key] = { name: key, revenue: 0, count: 0 }
      branchMap[key].revenue += Number(b.total || 0)
      branchMap[key].count += 1
    }
    const branchStats = Object.values(branchMap).sort((a, b) => b.revenue - a.revenue)
    const maxBranchRevenue = Math.max(1, ...branchStats.map((s) => s.revenue))

    return {
      totalRevenue,
      ticketRevenue,
      fnbRevenue,
      seatsSold,
      activeCount: activeBookings.length,
      upcomingCount,
      nowShowingCount,
      comingSoonCount,
      totalHalls,
      branchStats,
      maxBranchRevenue,
    }
  }, [allBookings, movies, cinemas])

  if (!adminReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070709] text-xs font-semibold text-zinc-400">
        Verifying signed admin session...
      </div>
    )
  }

  if (!isAdmin) {
    return <AdminLoginGate />
  }

  const sessionMins = String(Math.floor(sessionSecondsLeft / 60)).padStart(2, '0')
  const sessionSecs = String(sessionSecondsLeft % 60).padStart(2, '0')

  const currentTabMeta = NAV_TABS.find((t) => t.id === activeTab) || NAV_TABS[0]

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 pb-5 pt-1">
          <Link to="/" className="flex items-center gap-2">
            <BrandLogo />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-zinc-400 lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#D4AF37]" />
            <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#F0D57A]">
              Admin Console
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs font-semibold text-white">{adminUser?.name}</p>
        </div>

        <nav className="space-y-1">
          {NAV_TABS.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            const badge =
              item.id === 'movies'
                ? movies.length
                : item.id === 'bookings'
                ? metrics.upcomingCount
                : item.id === 'cinemas'
                ? cinemas.length
                : item.id === 'fnb'
                ? fnbItems.length
                : item.id === 'promos'
                ? promotions.length
                : item.id === 'security'
                ? auditLogs.length
                : null

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id)
                  setSidebarOpen(false)
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-[#E50914] text-white shadow-[0_6px_18px_rgba(229,9,20,0.35)]'
                    : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {badge !== null && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      active ? 'bg-black/25 text-white' : 'bg-white/[0.06] text-zinc-400'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/8 pt-4">
        <Link
          to="/"
          className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-bold text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.08]"
        >
          <span>View Live Website</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#D4AF37]" />
        </Link>
        <button
          onClick={() => logoutAdmin('Manual sign-out')}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-xs font-bold text-red-300 transition hover:bg-red-500/20 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out Admin
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen overflow-x-clip bg-[#070709] text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/8 bg-[#0B0B0F] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="h-full w-64 border-r border-white/10 bg-[#0B0B0F]"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-white/8 bg-[#070709]/92 px-3 backdrop-blur-xl sm:h-16 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-200 lg:hidden cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-extrabold text-white sm:text-xl">
                {currentTabMeta.label}
              </h1>
              <p className="hidden text-[11px] text-zinc-400 sm:block">
                Legend Cinema Cambodia • Live Operations Console
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              to="/"
              className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-white/25 hover:text-white sm:inline-flex"
            >
              Storefront <ArrowUpRight className="h-3.5 w-3.5 text-[#E50914]" />
            </Link>
            <button
              onClick={() => setActiveTab('security')}
              title="Session auto-lock countdown"
              className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300 transition hover:bg-emerald-500/20 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[11px] cursor-pointer"
            >
              <ShieldCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              <span>
                {admin2fa.enabled ? '2FA' : 'HMAC'} • {sessionMins}:{sessionSecs}
              </span>
            </button>
            <button
              onClick={() => logoutAdmin('Manual console lock')}
              title="Lock Admin Console Now"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:border-red-500/40 hover:bg-red-500/15 hover:text-red-300 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        {/* Page Body */}
        <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fade-up">
              {/* KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-white/10 bg-[#101015] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Gross Revenue
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                      <DollarSign className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-mono text-3xl font-extrabold text-white">
                    ${metrics.totalRevenue.toFixed(2)}
                  </p>
                  <p className="mt-1.5 flex items-center gap-1 text-[11px] text-emerald-400">
                    <TrendingUp className="h-3 w-3" />
                    Tickets ${metrics.ticketRevenue.toFixed(2)} • F&amp;B $
                    {metrics.fnbRevenue.toFixed(2)}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#101015] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Active Bookings
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E50914]/15 text-[#E50914]">
                      <Ticket className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-mono text-3xl font-extrabold text-white">
                    {metrics.activeCount}
                  </p>
                  <p className="mt-1.5 text-[11px] text-zinc-400">
                    {metrics.upcomingCount} upcoming • {metrics.seatsSold} seats booked
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#101015] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Movie Lineup
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]">
                      <Film className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-mono text-3xl font-extrabold text-white">
                    {movies.length}
                  </p>
                  <p className="mt-1.5 text-[11px] text-zinc-400">
                    {metrics.nowShowingCount} Now Showing • {metrics.comingSoonCount} Coming Soon
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#101015] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Cinema Network
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                      <Building2 className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-mono text-3xl font-extrabold text-white">
                    {cinemas.length}{' '}
                    <span className="text-sm font-semibold text-zinc-400">Branches</span>
                  </p>
                  <p className="mt-1.5 text-[11px] text-zinc-400">
                    {metrics.totalHalls} halls • {promotions.length} active promos
                  </p>
                </div>
              </div>

              {/* Analytics & Quick Actions */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Revenue by Cinema */}
                <div className="rounded-2xl border border-white/10 bg-[#101015] p-5 lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-base font-extrabold text-white">
                        Revenue by Cinema Branch
                      </h2>
                      <p className="text-xs text-zinc-400">
                        Live box-office &amp; F&amp;B sales across locations
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('bookings')}
                      className="text-xs font-bold text-[#E50914] hover:underline cursor-pointer"
                    >
                      All Bookings →
                    </button>
                  </div>

                  <div className="mt-5 space-y-3.5">
                    {metrics.branchStats.map((branch) => {
                      const pct = Math.round((branch.revenue / metrics.maxBranchRevenue) * 100)
                      return (
                        <div key={branch.name}>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-semibold text-zinc-200">{branch.name}</span>
                            <span className="font-mono text-zinc-300">
                              ${branch.revenue.toFixed(2)}{' '}
                              <span className="text-zinc-500">({branch.count})</span>
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#E50914] to-[#D4AF37] transition-all duration-500"
                              style={{ width: `${Math.max(4, pct)}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="rounded-2xl border border-white/10 bg-[#101015] p-5 lg:col-span-5">
                  <h2 className="font-display text-base font-extrabold text-white">Quick Actions</h2>
                  <p className="text-xs text-zinc-400">
                    Jump straight to common cinema management tasks
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                    {[
                      {
                        tab: 'movies',
                        title: 'Manage Movies & Releases',
                        desc: 'Add movies, edit formats, or toggle Now Showing',
                        icon: Film,
                        color: 'text-[#E50914]',
                      },
                      {
                        tab: 'bookings',
                        title: 'Check-In & Tickets Ledger',
                        desc: 'Verify QR passes, check in guests, or export CSV',
                        icon: Ticket,
                        color: 'text-sky-400',
                      },
                      {
                        tab: 'promos',
                        title: 'Create Checkout Promo Code',
                        desc: 'Launch instant % discount codes for checkout',
                        icon: Tag,
                        color: 'text-[#D4AF37]',
                      },
                      {
                        tab: 'fnb',
                        title: 'Update Concession F&B Menu',
                        desc: 'Adjust combo pricing, badges, and new items',
                        icon: Popcorn,
                        color: 'text-emerald-400',
                      },
                    ].map((action) => {
                      const Icon = action.icon
                      return (
                        <button
                          key={action.tab}
                          onClick={() => setActiveTab(action.tab)}
                          className="flex items-center gap-3 rounded-xl border border-white/8 bg-[#0A0A0E] p-3 text-left transition hover:border-white/20 hover:bg-white/[0.04] cursor-pointer"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.05]">
                            <Icon className={`h-4 w-4 ${action.color}`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-white">{action.title}</p>
                            <p className="truncate text-[11px] text-zinc-400">{action.desc}</p>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Recent Bookings Snapshot */}
              <div className="rounded-2xl border border-white/10 bg-[#101015] p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-extrabold text-white">
                    Recent Bookings
                  </h2>
                  <button
                    onClick={() => setActiveTab('bookings')}
                    className="text-xs font-bold text-[#E50914] hover:underline cursor-pointer"
                  >
                    Manage All ({allBookings.length}) →
                  </button>
                </div>

                <div className="mt-4 divide-y divide-white/6">
                  {allBookings.slice(0, 5).map((b) => (
                    <div
                      key={b.bookingCode}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={b.poster || '/images/fnb-combo.jpg'}
                          alt={b.title}
                          className="h-10 w-8 rounded-md object-cover"
                        />
                        <div>
                          <p className="font-bold text-white">
                            {b.title}{' '}
                            <span className="font-mono font-normal text-zinc-400">
                              #{b.bookingCode}
                            </span>
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            {b.guestName || 'Guest'} • {b.cinemaName} • {b.dateLabel}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            b.status === 'completed'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : b.status === 'cancelled'
                              ? 'bg-zinc-700/40 text-zinc-400'
                              : 'bg-sky-500/20 text-sky-300'
                          }`}
                        >
                          {b.status === 'completed' ? 'Checked In' : b.status}
                        </span>
                        <span className="font-mono font-extrabold text-white">
                          ${Number(b.total || 0).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'movies' && <AdminMoviesTab onNotify={notify} />}
          {activeTab === 'bookings' && <AdminBookingsTab onNotify={notify} />}
          {activeTab === 'cinemas' && <AdminCinemasTab onNotify={notify} />}
          {activeTab === 'fnb' && <AdminFnbTab onNotify={notify} />}
          {activeTab === 'promos' && <AdminPromosTab onNotify={notify} />}
          {activeTab === 'security' && <AdminSecurityTab onNotify={notify} />}
          {activeTab === 'settings' && <AdminSettingsTab onNotify={notify} />}
        </div>
      </div>

      {/* Live Feedback Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl border border-emerald-400/35 bg-[#101016]/95 px-4 py-3 text-xs font-bold text-white shadow-[0_16px_45px_rgba(0,0,0,0.8)] backdrop-blur-xl animate-fade-up">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  )
}
