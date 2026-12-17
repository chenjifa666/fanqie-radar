import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Database,
  Flame,
  LineChart,
  Sparkles,
  Star,
} from 'lucide-react'
import { Link } from 'react-router'
import { BookCover } from '@/components/book/BookCover'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button-variants'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useHeat, useHotwords, useMeta, useScore, useTrend } from '@/lib/api/queries'
import { formatCount, formatDate, formatPercent } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/stores/ui'

function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-muted', className)} />
}

export function DashboardPage() {
  const channel = useUiStore((state) => state.channel)
  const rank = useUiStore((state) => state.rank)
  const favorites = useUiStore((state) => state.favorites)

  const meta = useMeta()
  const heat = useHeat(channel, rank, 6)
  const trend = useTrend(channel, rank, 30)
  const hotwords = useHotwords(channel, rank, 12)
  const score = useScore(channel, rank, 5)

  const topHeat = heat.data?.items[0]
  const heatTotal = heat.data?.items.reduce(
    (sum, item) => sum + item.total_reads,
    0,
  )
  const topScore = score.data?.items[0]

  const stats = [
    {
      label: '数据快照',
      value: meta.isLoading ? '—' : String(meta.data?.snapshots ?? '—'),
      hint: '本地 JSON 快照文件',
      icon: Database,
      tone: 'bg-sky-50 text-sky-600',
    },
    {
      label: '收录作品',
      value: meta.isLoading ? '—' : formatCount(meta.data?.books),
      hint: `book_id 覆盖 ${formatCount(meta.data?.with_book_id)} 本`,
      icon: BookOpen,
      tone: 'bg-violet-50 text-violet-600',
    },
    {
      label: '候选收藏',
      value: String(favorites.length),
      hint: '保存在浏览器本地',
      icon: Star,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: '最新快照',
      value: formatDate(meta.data?.last_date),
      hint: meta.data?.available ? '本地数据可用' : '尚未发现快照',
      icon: CalendarDays,
      tone: 'bg-emerald-50 text-emerald-600',
    },
  ]

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">总览</h1>
            <Badge variant={meta.data?.available ? 'success' : 'outline'}>
              {meta.data?.available ? '本地数据' : '未接入'}
            </Badge>
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">
            番茄小说本地快照、题材热度与仿写选题分析。
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/analysis"
            className={buttonVariants({ variant: 'outline' })}
          >
            分析榜单
          </Link>
          <Link to="/scrape" className={buttonVariants()}>
            开始扫榜
            <ArrowUpRight />
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="overflow-hidden">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="mt-2 truncate text-2xl font-semibold tracking-tight">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={cn(
                    'grid size-9 shrink-0 place-items-center rounded-lg',
                    stat.tone,
                  )}
                >
                  <stat.icon className="size-4" />
                </div>
              </div>
              <p className="mt-3 truncate text-[11px] text-muted-foreground/80">
                {stat.hint}
              </p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>榜单走势</CardTitle>
              <CardDescription>
                对比同榜单最近两份快照的新上榜、掉榜和排名变化。
              </CardDescription>
            </div>
            {trend.data?.now_date ? (
              <Badge variant="outline">
                {formatDate(trend.data.now_date)}
              </Badge>
            ) : (
              <Badge variant="outline">等待数据</Badge>
            )}
          </CardHeader>
          <CardContent>
            {trend.isLoading && <Skeleton className="h-56 w-full" />}
            {trend.isError && (
              <div className="grid h-56 place-items-center rounded-lg border border-dashed border-rose-200 bg-rose-50/40 text-xs text-rose-700">
                趋势数据加载失败
              </div>
            )}
            {trend.data && !trend.data.available && (
              <div className="grid h-56 place-items-center rounded-lg border border-dashed border-border bg-muted/30 text-center">
                <div>
                  <LineChart className="mx-auto size-5 text-muted-foreground" />
                  <p className="mt-2 text-sm font-medium">暂无趋势差分</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {trend.data.hint}
                  </p>
                </div>
              </div>
            )}
            {trend.data?.available && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <TrendMetric
                    label="新上榜"
                    value={trend.data.summary?.entered ?? 0}
                    tone="text-emerald-600"
                    icon={ArrowUpRight}
                  />
                  <TrendMetric
                    label="掉出榜单"
                    value={trend.data.summary?.dropped ?? 0}
                    tone="text-rose-600"
                    icon={ArrowDownRight}
                  />
                  <TrendMetric
                    label="排名变化"
                    value={trend.data.summary?.moved ?? 0}
                    tone="text-sky-600"
                    icon={LineChart}
                  />
                </div>
                <div className="rounded-lg border border-border">
                  <div className="flex items-center justify-between border-b border-border px-3 py-2">
                    <p className="text-xs font-medium">新上榜作品</p>
                    <Link
                      to="/trends"
                      className="text-[11px] text-primary hover:underline"
                    >
                      查看全部
                    </Link>
                  </div>
                  <div className="divide-y divide-border">
                    {(trend.data.entered ?? []).slice(0, 3).map((item) => (
                      <div
                        key={item.book_id}
                        className="flex items-center gap-3 px-3 py-2"
                      >
                        <span className="grid size-6 shrink-0 place-items-center rounded-md bg-emerald-50 text-[10px] font-semibold text-emerald-700">
                          {item.now_pos}
                        </span>
                        <p className="min-w-0 flex-1 truncate text-xs font-medium">
                          {item.title}
                        </p>
                        <span className="text-[11px] text-muted-foreground">
                          {formatCount(item.reads)} 在读
                        </span>
                      </div>
                    ))}
                    {!trend.data.entered?.length && (
                      <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                        当前没有新上榜作品
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="overflow-hidden border-amber-200/75 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 text-xs font-medium text-amber-800">
                <Sparkles className="size-4" />
                今日洞察
              </div>
              <p className="mt-3 text-base font-semibold leading-snug tracking-tight text-amber-950">
                {topHeat
                  ? `${topHeat.category} 是当前吸量最高的品类`
                  : '等待题材热度数据'}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-amber-900/65">
                {topHeat
                  ? `${topHeat.count} 本书合计 ${formatCount(topHeat.total_reads)} 在读，占当前榜单 ${formatPercent(topHeat.total_reads, heatTotal ?? 0)}。`
                  : '接入本地快照后会展示最值得关注的题材。'}
              </p>
              {topScore && (
                <div className="mt-4 rounded-lg border border-amber-200/70 bg-card/70 p-2.5 backdrop-blur">
                  <p className="text-[10px] font-medium text-amber-800/70">
                    当前仿写评分最高
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <p className="min-w-0 flex-1 truncate text-xs font-semibold text-amber-950">
                      {topScore.title}
                    </p>
                    <Badge>{topScore.score.toFixed(1)}</Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>候选收藏</CardTitle>
                <CardDescription>保存在浏览器本地。</CardDescription>
              </div>
              <Link
                to="/favorites"
                className="text-[11px] text-primary hover:underline"
              >
                全部
              </Link>
            </CardHeader>
            <CardContent className="pt-1">
              {favorites.length ? (
                <div className="space-y-2">
                  {favorites.slice(0, 3).map((favorite) => (
                    <div
                      key={favorite.book_id}
                      className="flex items-center gap-2.5 rounded-lg bg-muted/45 p-2"
                    >
                      <BookCover book={favorite} className="h-10 w-8" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium">
                          {favorite.title}
                        </p>
                        <p className="mt-0.5 text-[10px] text-muted-foreground">
                          {formatCount(favorite.reads)} 在读
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-border bg-muted/30 px-4 py-6 text-center">
                  <p className="text-xs font-medium text-muted-foreground">
                    还没有收藏
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground/70">
                    在榜单里点星标即可加入候选。
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>题材热度</CardTitle>
              <CardDescription>按品类在读总量排序。</CardDescription>
            </div>
            <Link
              to="/analysis"
              className="text-[11px] text-primary hover:underline"
            >
              更多
            </Link>
          </CardHeader>
          <CardContent className="pt-2">
            {heat.isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((item) => (
                  <Skeleton key={item} className="h-5 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {(heat.data?.items ?? []).slice(0, 6).map((item) => (
                  <div key={item.category} className="flex items-center gap-3">
                    <span className="w-16 shrink-0 truncate text-[11px] font-medium">
                      {item.category}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary/75"
                        style={{
                          width: `${Math.max(
                            4,
                            (item.total_reads / (topHeat?.total_reads || 1)) *
                              100,
                          )}%`,
                        }}
                      />
                    </div>
                    <span className="w-12 text-right text-[10px] tabular-nums text-muted-foreground">
                      {formatCount(item.total_reads)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>书名热词</CardTitle>
              <CardDescription>当前书名里出现频率最高的套路词。</CardDescription>
            </div>
            <Flame className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pt-2">
            <div className="flex flex-wrap gap-2">
              {(hotwords.data?.items ?? []).map((item, index) => (
                <Badge
                  key={item.word}
                  variant={index < 3 ? 'default' : 'outline'}
                  className="h-7 px-2.5 text-xs"
                >
                  {item.word}
                  <span className="ml-1 opacity-60">{item.count}</span>
                </Badge>
              ))}
            </div>
            {hotwords.isLoading && (
              <div className="mt-3 flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <Skeleton key={item} className="h-7 w-16" />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

function TrendMetric({
  label,
  value,
  tone,
  icon: Icon,
}: {
  label: string
  value: number
  tone: string
  icon: typeof LineChart
}) {
  return (
    <div className="rounded-lg bg-muted/45 p-3">
      <div className="flex items-center justify-between">
        <p className="text-[10px] text-muted-foreground">{label}</p>
        <Icon className={cn('size-3.5', tone)} />
      </div>
      <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
    </div>
  )
}
