import { useState } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  Flame,
  GitCompareArrows,
  LineChart,
} from 'lucide-react'
import { BookDetailDialog } from '@/components/book/BookDetailDialog'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/state'
import { useHotwords, useTrend } from '@/lib/api/queries'
import type { Book } from '@/lib/api/types'
import { formatCount, formatDate } from '@/lib/format'
import { useUiStore } from '@/stores/ui'

export function TrendsPage() {
  const channel = useUiStore((state) => state.channel)
  const rank = useUiStore((state) => state.rank)
  const [openBookId, setOpenBookId] = useState<string | null>(null)

  const trend = useTrend(channel, rank, 30)
  const hotwords = useHotwords(channel, rank, 24)
  const trendData = trend.data

  const fallback: Book | undefined = openBookId
    ? { book_id: openBookId, title: '作品详情' }
    : undefined

  return (
    <div className="space-y-4">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">热词趋势</h1>
            <Badge variant="outline">
              {channel === 'female' ? '女频' : '男频'} ·{' '}
              {rank === 'read' ? '阅读榜' : '新书榜'}
            </Badge>
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">
            对比同榜单最近两份快照，观察榜单流动与书名热词。
          </p>
        </div>
        {trendData?.now_date && (
          <Badge variant="outline">
            {formatDate(trendData.prev_date)} → {formatDate(trendData.now_date)}
          </Badge>
        )}
      </section>

      {trend.isLoading && <LoadingState label="正在计算榜单趋势…" />}
      {trend.isError && (
        <ErrorState
          message={trend.error.message}
          onRetry={() => trend.refetch()}
        />
      )}
      {trendData && !trendData.available && (
        <EmptyState
          title="暂无趋势差分"
          description={trendData.hint}
          icon={LineChart}
        />
      )}

      {trendData?.available && (
        <>
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SummaryCard
              label="新上榜"
              value={trendData.summary?.entered ?? 0}
              icon={ArrowUpRight}
              tone="bg-emerald-50 text-emerald-600"
            />
            <SummaryCard
              label="掉出榜单"
              value={trendData.summary?.dropped ?? 0}
              icon={ArrowDownRight}
              tone="bg-rose-50 text-rose-600"
            />
            <SummaryCard
              label="排名变化"
              value={trendData.summary?.moved ?? 0}
              icon={GitCompareArrows}
              tone="bg-sky-50 text-sky-600"
            />
          </section>

          <section className="grid gap-4 xl:grid-cols-3">
            <TrendList
              title="新上榜"
              description="最新快照中新出现的作品。"
              tone="text-emerald-600"
              items={(trendData.entered ?? []).slice(0, 12).map((item) => ({
                id: item.book_id,
                title: item.title,
                meta: `第 ${item.now_pos} 名 · ${formatCount(item.reads)} 在读`,
                value: '+',
                reads: item.reads,
              }))}
              onOpen={setOpenBookId}
            />

            <TrendList
              title="掉出榜单"
              description="上一份快照中存在、当前已掉榜。"
              tone="text-rose-600"
              items={(trendData.dropped ?? []).slice(0, 12).map((item) => ({
                id: item.book_id,
                title: item.title,
                meta: `原第 ${item.prev_pos} 名 · ${formatCount(item.prev_reads)} 在读`,
                value: '−',
                reads: item.prev_reads,
              }))}
              onOpen={setOpenBookId}
            />

            <TrendList
              title="排名变化"
              description="仍在榜，但名次或在读发生变化。"
              tone="text-sky-600"
              items={(trendData.moved ?? []).slice(0, 12).map((item) => ({
                id: item.book_id,
                title: item.title,
                meta: `${item.prev_pos} → ${item.now_pos} · ${formatCount(item.reads)} 在读`,
                value:
                  item.delta_pos > 0
                    ? `↑${item.delta_pos}`
                    : item.delta_pos < 0
                      ? `↓${Math.abs(item.delta_pos)}`
                      : '—',
                reads: item.reads,
              }))}
              onOpen={setOpenBookId}
            />
          </section>
        </>
      )}

      <Card>
        <CardHeader>
          <div>
            <CardTitle>书名热词</CardTitle>
            <CardDescription>
              当前榜单书名中高频出现的题材与套路词。
            </CardDescription>
          </div>
          <Flame className="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="pt-2">
          {hotwords.isLoading && (
            <LoadingState label="正在统计热词…" className="min-h-28" />
          )}
          {hotwords.isError && (
            <ErrorState
              message={hotwords.error.message}
              onRetry={() => hotwords.refetch()}
              className="min-h-28"
            />
          )}
          {hotwords.isSuccess && (
            <div className="flex flex-wrap gap-2">
              {hotwords.data.items.map((item, index) => (
                <span
                  key={item.word}
                  className={
                    index < 5
                      ? 'inline-flex h-8 items-center rounded-full bg-accent px-3 text-xs font-medium text-accent-foreground'
                      : 'inline-flex h-8 items-center rounded-full border border-border bg-card px-3 text-xs text-muted-foreground'
                  }
                >
                  {item.word}
                  <span className="ml-1.5 tabular-nums opacity-55">
                    {item.count}
                  </span>
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <BookDetailDialog
        bookId={openBookId}
        fallback={fallback}
        open={Boolean(openBookId)}
        onOpenChange={(open) => {
          if (!open) setOpenBookId(null)
        }}
      />
    </div>
  )
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string
  value: number
  icon: typeof ArrowUpRight
  tone: string
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className={`grid size-10 place-items-center rounded-lg ${tone}`}>
          <Icon className="size-4" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function TrendList({
  title,
  description,
  tone,
  items,
  onOpen,
}: {
  title: string
  description: string
  tone: string
  items: {
    id: string
    title: string
    meta: string
    value: string
    reads: number
  }[]
  onOpen: (bookId: string) => void
}) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <span className={`text-xs font-semibold tabular-nums ${tone}`}>
          {items.length}
        </span>
      </CardHeader>
      <CardContent className="pt-1">
        {items.length ? (
          <div className="divide-y divide-border">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-muted/35"
                onClick={() => onOpen(item.id)}
              >
                <span className={`w-8 shrink-0 text-xs font-semibold ${tone}`}>
                  {item.value}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                    {item.meta}
                  </span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-xs text-muted-foreground">
            暂无记录
          </p>
        )}
      </CardContent>
    </Card>
  )
}
