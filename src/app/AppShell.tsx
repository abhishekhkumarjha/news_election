import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell, CalendarRange, Check, ChevronDown, ChevronsLeft, ChevronsRight, CornerDownLeft, LogOut, MapPin,
  Menu, RefreshCw, Search, User, X,
} from 'lucide-react'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate, useOutlet } from 'react-router-dom'
import { Popover, Wordmark, Mark } from '../components/Brand'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { ago, cx, Kbd, Skeleton } from '../components/ui'
import { NOTIFICATIONS, TOPICS } from '../data/demo'
import { STATES } from '../data/elections'
import { useDataset } from '../lib/data'
import { FiltersProvider, RANGE_LABEL, type RangeKey, useFilters, WORKSPACES } from '../lib/filters'
import { NAV, type NavItem } from './nav'

export default function AppShell() {
  return (
    <FiltersProvider>
      <Shell />
    </FiltersProvider>
  )
}

function Shell() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('piq.sidebar') === '1')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()
  const outlet = useOutlet()

  useEffect(() => localStorage.setItem('piq.sidebar', collapsed ? '1' : '0'), [collapsed])
  useEffect(() => setMobileOpen(false), [location.pathname])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  return (
    <div className="flex min-h-screen bg-ink-900">
      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 64 : 248 }}
        transition={{ duration: 0.28, ease: [0.25, 1, 0.5, 1] }}
        className="sticky top-0 hidden h-screen shrink-0 border-r hairline bg-ink-950/60 lg:block"
      >
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      </motion.aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-ink-950/70 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[272px] border-r hairline bg-ink-950 lg:hidden"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.26, ease: [0.25, 1, 0.5, 1] }}
            >
              <Sidebar collapsed={false} onToggle={() => setMobileOpen(false)} mobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMobileOpen(true)} onSearch={() => setSearchOpen(true)} />
        <main className="min-w-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
            >
              <ErrorBoundary resetKey={location.pathname}>
                <Suspense fallback={<div className="p-6"><Skeleton className="h-6 w-1/3" /></div>}>{outlet}</Suspense>
              </ErrorBoundary>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}

// ── Sidebar ────────────────────────────────────────────────────
function Sidebar({ collapsed, onToggle, mobile }: { collapsed: boolean; onToggle: () => void; mobile?: boolean }) {
  const groups = ['Intelligence', 'Elections', 'Workspace'] as const
  return (
    <nav aria-label="Primary" className="flex h-full flex-col">
      <div className={cx('flex h-14 items-center border-b hairline', collapsed ? 'justify-center px-0' : 'justify-between px-4')}>
        {collapsed ? <Mark /> : <Wordmark />}
        {mobile && (
          <button onClick={onToggle} aria-label="Close navigation" className="rounded-sm p-1.5 text-fg-muted hover:bg-ink-700">
            <X size={16} />
          </button>
        )}
      </div>

      <WorkspaceSwitcher collapsed={collapsed} />

      <div className="flex-1 space-y-5 overflow-y-auto overflow-x-hidden px-2.5 py-3">
        {groups.map((g) => (
          <div key={g}>
            {!collapsed && <p className="eyebrow mb-1.5 px-2.5">{g}</p>}
            {collapsed && <div className="mx-auto mb-2 h-px w-6 bg-white/5" />}
            <ul className="space-y-px">
              {NAV.filter((n) => n.group === g).map((n) => (
                <li key={n.to}>
                  <SideLink item={n} collapsed={collapsed} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {!mobile && (
        <button
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cx(
            'flex h-11 items-center gap-2 border-t hairline text-[12px] text-fg-subtle transition-colors hover:text-fg',
            collapsed ? 'justify-center' : 'px-5',
          )}
        >
          {collapsed ? <ChevronsRight size={15} /> : <ChevronsLeft size={15} />}
          {!collapsed && 'Collapse'}
        </button>
      )}
    </nav>
  )
}

function SideLink({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.to === '/app'}
      className={({ isActive }) =>
        cx(
          'group relative flex h-8.5 items-center gap-2.5 rounded-sm text-[13px] transition-colors duration-150',
          collapsed ? 'justify-center' : 'px-2.5',
          isActive ? 'bg-ink-700/70 text-fg' : 'text-fg-muted hover:bg-ink-800 hover:text-fg',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="nav-active"
              className="absolute top-1.5 bottom-1.5 -left-2.5 w-[3px] rounded-r-full bg-signal"
              transition={{ type: 'spring', stiffness: 520, damping: 42 }}
            />
          )}
          <Icon size={16} strokeWidth={1.75} className={cx('shrink-0', isActive && 'text-signal')} aria-hidden />
          {!collapsed && <span className="truncate">{item.label}</span>}
          {!collapsed && item.badge && (
            <span
              className={cx(
                'ml-auto inline-flex items-center gap-1 rounded-xs px-1.5 py-px font-mono text-[10px]',
                item.badge === 'Live' ? 'text-ok' : 'bg-bad/15 text-bad',
              )}
            >
              {item.badge === 'Live' && <span className="size-1.5 animate-pulse rounded-full bg-ok" aria-hidden />}
              {item.badge}
            </span>
          )}
          {collapsed && (
            <span
              role="tooltip"
              className="pointer-events-none absolute left-full z-50 ml-3 -translate-x-1 whitespace-nowrap rounded-sm border border-white/10 bg-ink-950 px-2.5 py-1.5 text-[12px] text-fg opacity-0 shadow-xl transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
            >
              {item.label}
            </span>
          )}
          {collapsed && item.badge && item.badge !== 'Live' && (
            <span className="absolute top-1.5 right-2.5 size-1.5 rounded-full bg-bad" aria-hidden />
          )}
        </>
      )}
    </NavLink>
  )
}

function WorkspaceSwitcher({ collapsed }: { collapsed: boolean }) {
  const { workspace, setWorkspace } = useFilters()
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const initials = workspace.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
  return (
    <div className={cx('relative border-b hairline', collapsed ? 'px-2.5 py-2.5' : 'px-3 py-2.5')}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Workspace: ${workspace.name}`}
        className={cx(
          'flex w-full items-center gap-2.5 rounded-sm p-1.5 text-left transition-colors hover:bg-ink-800',
          collapsed && 'justify-center',
        )}
      >
        <span className="grid size-7 shrink-0 place-items-center rounded-sm bg-royal/20 font-mono text-[11px] font-semibold text-royal">
          {initials}
        </span>
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-medium text-fg">{workspace.name}</span>
              <span className="block text-[11px] text-fg-subtle">{workspace.plan} workspace</span>
            </span>
            <ChevronDown size={14} className="text-fg-subtle" />
          </>
        )}
      </button>
      <Popover open={open} onClose={close} align="left" className="w-60 p-1">
        <p className="eyebrow px-2.5 pt-2 pb-1.5">Switch workspace</p>
        <ul role="listbox">
          {WORKSPACES.map((w) => (
            <li key={w.id}>
              <button
                role="option"
                aria-selected={w.id === workspace.id}
                onClick={() => {
                  setWorkspace(w.id)
                  close()
                }}
                className="flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-left text-[12.5px] text-fg-muted hover:bg-ink-700 hover:text-fg"
              >
                <span>
                  {w.name}
                  <span className="ml-2 text-[11px] text-fg-subtle">{w.plan}</span>
                </span>
                {w.id === workspace.id && <Check size={14} className="text-signal" />}
              </button>
            </li>
          ))}
        </ul>
      </Popover>
    </div>
  )
}

// ── Topbar ─────────────────────────────────────────────────────
function Topbar({ onMenu, onSearch }: { onMenu: () => void; onSearch: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b hairline bg-ink-900/85 px-3 backdrop-blur-md sm:gap-3 sm:px-5">
      <button onClick={onMenu} aria-label="Open navigation" className="rounded-sm p-2 text-fg-muted hover:bg-ink-800 lg:hidden">
        <Menu size={18} />
      </button>

      <button
        onClick={onSearch}
        className="flex h-8.5 min-w-0 flex-1 items-center gap-2 rounded-sm border hairline bg-ink-850 px-2.5 text-left text-[12.5px] text-fg-subtle transition-colors hover:border-white/15 sm:max-w-80"
      >
        <Search size={14} aria-hidden />
        <span className="truncate">Search seats, people, states…</span>
        <span className="ml-auto hidden gap-0.5 sm:flex">
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <StateSelector />
        <RangeSelector />
        <RefreshIndicator />
        <Notifications />
        <ProfileMenu />
      </div>
    </header>
  )
}

function StateSelector() {
  const { state, setState } = useFilters()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const close = useCallback(() => setOpen(false), [])
  const list = STATES.filter((s) => s.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name))
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cx(
          'flex h-8.5 items-center gap-1.5 rounded-sm border px-2.5 text-[12.5px] transition-colors',
          state ? 'border-signal/40 bg-signal/10 text-fg' : 'hairline bg-ink-850 text-fg-muted hover:text-fg',
        )}
      >
        <MapPin size={14} aria-hidden className={state ? 'text-signal' : ''} />
        <span className="hidden max-w-36 truncate md:inline">{state ?? 'All India'}</span>
        <ChevronDown size={13} className="hidden md:block" aria-hidden />
      </button>
      <Popover open={open} onClose={close} className="w-72 p-1.5">
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Filter 36 states & UTs"
          aria-label="Filter states"
          className="mb-1 h-8 w-full rounded-sm border hairline bg-ink-900 px-2.5 text-[12.5px] text-fg placeholder:text-fg-subtle focus:border-signal/50 focus:outline-none"
        />
        <ul role="listbox" className="max-h-72 overflow-y-auto">
          {!q && (
            <li>
              <button
                role="option"
                aria-selected={!state}
                onClick={() => {
                  setState(null)
                  close()
                }}
                className="flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-[12.5px] text-fg-muted hover:bg-ink-700 hover:text-fg"
              >
                All India <span className="num text-[11px] text-fg-subtle">543 seats</span>
              </button>
            </li>
          )}
          {list.map((s) => (
            <li key={s.code}>
              <button
                role="option"
                aria-selected={state === s.name}
                onClick={() => {
                  setState(s.name)
                  close()
                  setQ('')
                }}
                className={cx(
                  'flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-[12.5px] hover:bg-ink-700 hover:text-fg',
                  state === s.name ? 'text-signal' : 'text-fg-muted',
                )}
              >
                <span className="truncate">{s.name}</span>
                <span className="num shrink-0 text-[11px] text-fg-subtle">{s.seats} seats</span>
              </button>
            </li>
          ))}
          {list.length === 0 && <li className="px-2.5 py-3 text-[12px] text-fg-subtle">No state matches “{q}”.</li>}
        </ul>
      </Popover>
    </div>
  )
}

function RangeSelector() {
  const { range, setRange } = useFilters()
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-8.5 items-center gap-1.5 rounded-sm border hairline bg-ink-850 px-2.5 text-[12.5px] text-fg-muted transition-colors hover:text-fg"
      >
        <CalendarRange size={14} aria-hidden />
        <span className="num hidden sm:inline">{range.toUpperCase()}</span>
        <ChevronDown size={13} className="hidden sm:block" aria-hidden />
      </button>
      <Popover open={open} onClose={close} className="w-48 p-1">
        <ul role="listbox" aria-label="Date range">
          {(Object.keys(RANGE_LABEL) as RangeKey[]).map((r) => (
            <li key={r}>
              <button
                role="option"
                aria-selected={r === range}
                onClick={() => {
                  setRange(r)
                  close()
                }}
                className="flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-[12.5px] text-fg-muted hover:bg-ink-700 hover:text-fg"
              >
                {RANGE_LABEL[r]}
                {r === range && <Check size={13} className="text-signal" />}
              </button>
            </li>
          ))}
        </ul>
      </Popover>
    </div>
  )
}

function RefreshIndicator() {
  const { refresh, lastSync } = useFilters()
  const [spinning, setSpinning] = useState(false)
  const [, force] = useState(0)
  useEffect(() => {
    const t = setInterval(() => force((x) => x + 1), 15000)
    return () => clearInterval(t)
  }, [])
  const secs = Math.max(0, Math.round((Date.now() - lastSync) / 1000))
  return (
    <button
      onClick={() => {
        setSpinning(true)
        refresh()
        setTimeout(() => setSpinning(false), 700)
      }}
      aria-label="Refresh data"
      title={`Synced ${secs < 60 ? `${secs}s` : `${Math.floor(secs / 60)}m`} ago`}
      className="hidden h-8.5 items-center gap-1.5 rounded-sm px-2 text-[11.5px] text-fg-subtle transition-colors hover:bg-ink-800 hover:text-fg xl:flex"
    >
      <motion.span animate={{ rotate: spinning ? 360 : 0 }} transition={{ duration: spinning ? 0.7 : 0, ease: 'linear' }}>
        <RefreshCw size={13} aria-hidden />
      </motion.span>
      <span className="num">{secs < 60 ? `${secs}s` : `${Math.floor(secs / 60)}m`} ago</span>
    </button>
  )
}

function Notifications() {
  const [open, setOpen] = useState(false)
  const [read, setRead] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const tone = { critical: 'bg-bad', warning: 'bg-warn', info: 'bg-royal' } as const
  return (
    <div className="relative">
      <button
        onClick={() => {
          setOpen((o) => !o)
        }}
        aria-label={read ? 'Notifications' : 'Notifications, 2 unread'}
        aria-expanded={open}
        className="relative grid size-8.5 place-items-center rounded-sm text-fg-muted transition-colors hover:bg-ink-800 hover:text-fg"
      >
        <Bell size={16} />
        {!read && (
          <span className="absolute top-1.5 right-1.5 flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-bad/70" />
            <span className="relative size-2 rounded-full border border-ink-900 bg-bad" />
          </span>
        )}
      </button>
      <Popover open={open} onClose={close} className="w-[min(92vw,360px)]">
        <div className="flex items-center justify-between border-b hairline px-4 py-3">
          <p className="text-[13px] font-semibold">Alerts</p>
          <button onClick={() => setRead(true)} className="text-[11.5px] text-signal hover:underline">
            Mark all read
          </button>
        </div>
        <ul className="max-h-96 divide-y divide-white/5 overflow-y-auto">
          {NOTIFICATIONS.map((n) => (
            <li key={n.id} className="flex gap-3 px-4 py-3 transition-colors hover:bg-ink-800">
              <span className={cx('mt-1.5 size-1.5 shrink-0 rounded-full', tone[n.level])} aria-hidden />
              <div className="min-w-0">
                <p className="text-[12.5px] font-medium text-fg">
                  <span className="sr-only">{n.level}: </span>
                  {n.title}
                </p>
                <p className="mt-0.5 text-[12px] text-fg-muted">{n.body}</p>
                <p className="num mt-1 text-[10.5px] text-fg-subtle">{ago(n.minutesAgo)}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="border-t hairline px-4 py-2 text-[10.5px] text-fg-subtle">Alerts are generated from demo data.</p>
      </Popover>
    </div>
  )
}

function ProfileMenu() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const nav = useNavigate()
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Account menu"
        aria-expanded={open}
        className="ml-0.5 grid size-8 place-items-center rounded-full bg-gradient-to-br from-royal to-signal-dim text-[11px] font-semibold text-fg ring-1 ring-white/10 transition hover:ring-white/30"
      >
        ED
      </button>
      <Popover open={open} onClose={close} className="w-60 p-1">
        <div className="border-b hairline px-3 py-2.5">
          <p className="text-[13px] font-medium">Editor (demo)</p>
          <p className="text-[11.5px] text-fg-subtle">Political Desk · Admin</p>
        </div>
        <button
          onClick={() => nav('/app/settings')}
          className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-[12.5px] text-fg-muted hover:bg-ink-700 hover:text-fg"
        >
          <User size={14} /> Profile & preferences
        </button>
        <button
          onClick={() => nav('/')}
          className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-[12.5px] text-fg-muted hover:bg-ink-700 hover:text-fg"
        >
          <LogOut size={14} /> Sign out
        </button>
      </Popover>
    </div>
  )
}

// ── Search palette ─────────────────────────────────────────────
interface Hit {
  id: string
  kind: 'Module' | 'State' | 'Seat' | 'Person' | 'Topic'
  label: string
  meta?: string
  go: () => void
}

function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const nav = useNavigate()
  const { setState } = useFilters()
  const listRef = useRef<HTMLUListElement>(null)
  // Loaded once and cached by loadDataset; the palette works without them while they load.
  const seats = useDataset('seats-2024').data
  const people = useDataset('people').data

  useEffect(() => {
    if (open) {
      setQ('')
      setIdx(0)
    }
  }, [open])

  const hits = useMemo<Hit[]>(() => {
    const s = q.trim().toLowerCase()
    const all: Hit[] = [
      ...NAV.map((n) => ({ id: n.to, kind: 'Module' as const, label: n.label, go: () => nav(n.to) })),
      ...STATES.map((st) => ({
        id: st.code,
        kind: 'State' as const,
        label: st.name,
        meta: `${st.seats} seats`,
        go: () => {
          setState(st.name)
          nav('/app/constituencies')
        },
      })),
      ...TOPICS.map((t) => ({ id: t.id, kind: 'Topic' as const, label: t.name, meta: t.cluster, go: () => nav('/app/topics') })),
      ...(seats ?? []).map((x) => ({
        id: x.id,
        kind: 'Seat' as const,
        label: x.name,
        meta: `${x.state} · ${x.party} 2024`,
        go: () => {
          setState(x.state)
          nav(`/app/constituencies?seat=${encodeURIComponent(x.id)}`)
        },
      })),
      ...(people ?? []).map((x) => ({
        id: `${x.name}|${x.state}`,
        kind: 'Person' as const,
        label: x.name,
        meta: `${x.state} · ${x.contests.at(-1)?.p ?? ''} ${x.contests.at(-1)?.y ?? ''}`,
        go: () => {
          setState(null)
          nav(`/app/candidates?q=${encodeURIComponent(x.name)}`)
        },
      })),
    ]
    if (!s) return all.filter((h) => h.kind === 'Module').slice(0, 7)
    // Label matches first (prefix before substring), then metadata matches; people only on label.
    const rank = (h: Hit) => {
      const l = h.label.toLowerCase()
      if (l.startsWith(s)) return 0
      if (l.includes(s)) return 1
      if (h.kind !== 'Person' && h.meta?.toLowerCase().includes(s)) return 2
      return 9
    }
    return all
      .map((h) => [rank(h), h] as const)
      .filter(([r]) => r < 9)
      .sort((a, b) => a[0] - b[0])
      .slice(0, 14)
      .map(([, h]) => h)
  }, [q, nav, setState, seats, people])

  const choose = (h: Hit) => {
    h.go()
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-start justify-center bg-ink-950/70 px-4 pt-[12vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search"
            initial={{ opacity: 0, y: -8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-xl overflow-hidden rounded-md border border-white/10 bg-ink-850 shadow-2xl shadow-black/60"
          >
            <div className="flex items-center gap-2.5 border-b hairline px-4">
              <Search size={16} className="text-fg-subtle" aria-hidden />
              <input
                autoFocus
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setIdx(0)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') onClose()
                  if (e.key === 'ArrowDown') {
                    e.preventDefault()
                    setIdx((i) => Math.min(hits.length - 1, i + 1))
                  }
                  if (e.key === 'ArrowUp') {
                    e.preventDefault()
                    setIdx((i) => Math.max(0, i - 1))
                  }
                  if (e.key === 'Enter' && hits[idx]) choose(hits[idx])
                }}
                placeholder="Search seats, people, states, modules"
                aria-label="Search query"
                className="h-12 flex-1 bg-transparent text-[14px] text-fg placeholder:text-fg-subtle focus:outline-none"
              />
              <Kbd>Esc</Kbd>
            </div>
            {hits.length === 0 ? (
              <div className="px-5 py-8">
                <p className="text-[13px] text-fg">Nothing matches “{q}”.</p>
                <p className="mt-1 text-[12.5px] text-fg-muted">
                  Try a seat (“Wayanad”), a person, a state (“Kerala”) or a module (“survey”).
                </p>
              </div>
            ) : (
              <ul ref={listRef} role="listbox" className="max-h-80 overflow-y-auto p-1.5">
                {!q && <li className="eyebrow px-2.5 pt-1.5 pb-1">Jump to</li>}
                {hits.map((h, i) => (
                  <li key={h.kind + h.id}>
                    <button
                      role="option"
                      aria-selected={i === idx}
                      onMouseEnter={() => setIdx(i)}
                      onClick={() => choose(h)}
                      className={cx(
                        'flex w-full items-center gap-3 rounded-sm px-2.5 py-2 text-left text-[13px]',
                        i === idx ? 'bg-ink-700 text-fg' : 'text-fg-muted',
                      )}
                    >
                      <span className="w-17 shrink-0 font-mono text-[10px] uppercase tracking-wider text-fg-subtle">{h.kind}</span>
                      <span className="truncate">{h.label}</span>
                      {h.meta && <span className="ml-auto shrink-0 text-[11.5px] text-fg-subtle">{h.meta}</span>}
                      {i === idx && <CornerDownLeft size={13} className="shrink-0 text-fg-subtle" aria-hidden />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
