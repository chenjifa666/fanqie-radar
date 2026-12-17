import {
  BarChart3,
  BookOpen,
  Database,
  Flame,
  LayoutDashboard,
  Radar,
  Search,
  Settings,
  Star,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/stores/ui'

type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: '总览',
    items: [{ to: '/', label: '仪表盘', icon: LayoutDashboard, end: true }],
  },
  {
    label: '数据',
    items: [
      { to: '/ranks', label: '榜单浏览', icon: BookOpen },
      { to: '/analysis', label: '题材分析', icon: BarChart3 },
      { to: '/trends', label: '热词趋势', icon: Flame },
    ],
  },
  {
    label: '工具',
    items: [
      { to: '/scrape', label: '扫榜采集', icon: Search },
      { to: '/favorites', label: '候选收藏', icon: Star },
    ],
  },
  {
    label: '系统',
    items: [
      { to: '/sources', label: '数据源', icon: Database },
      { to: '/settings', label: '设置', icon: Settings },
    ],
  },
]

export function Sidebar() {
  const sidebarOpen = useUiStore((state) => state.sidebarOpen)
  const closeSidebar = useUiStore((state) => state.closeSidebar)

  return (
    <>
      <button
        type="button"
        aria-label="关闭侧栏"
        className={cn(
          'fixed inset-0 z-40 bg-slate-950/20 backdrop-blur-[2px] transition-opacity lg:hidden',
          sidebarOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0',
        )}
        onClick={closeSidebar}
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-sidebar text-sidebar-foreground transition-transform duration-200 ease-out lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center gap-3 border-b border-border px-5">
          <div className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Radar className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold tracking-tight">番茄雷达</p>
            <p className="text-[11px] text-muted-foreground">
              Fanqie Radar
            </p>
          </div>
          <button
            type="button"
            aria-label="关闭侧栏"
            className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
            onClick={closeSidebar}
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-5">
            {groups.map((group) => (
              <div key={group.label}>
                <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/70">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={closeSidebar}
                      className={({ isActive }) =>
                        cn(
                          'flex h-9 items-center gap-2.5 rounded-lg px-3 text-[13px] font-medium text-muted-foreground transition-colors',
                          'hover:bg-muted hover:text-foreground',
                          isActive &&
                            'bg-accent text-accent-foreground hover:bg-accent',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <item.icon
                            className={cn(
                              'size-4',
                              isActive
                                ? 'text-primary'
                                : 'text-muted-foreground/80',
                            )}
                          />
                          <span>{item.label}</span>
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </nav>

        <div className="border-t border-border p-3">
          <div className="rounded-xl border border-border bg-muted/55 p-3">
            <div className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              <p className="text-xs font-medium">本地数据模式</p>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              当前读取 JSON 快照，后续版本接入数据库。
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
