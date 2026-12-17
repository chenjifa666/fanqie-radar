import { useState } from 'react'
import { BarChart3, Flame, Sparkles, Star } from 'lucide-react'
import { BookDetailDialog } from '@/components/book/BookDetailDialog'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ErrorState, LoadingState } from '@/components/ui/state'
import { useHeat, useScore } from '@/lib/api/queries'
import { formatCount, formatPercent } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/stores/ui'

export function AnalysisPage() {
  const channel = useUiStore((state) => state.channel)
  const rank = useUiStore((state) => state.rank)
  const [openBookId, setOpenBookId] = useState<string | null>(null)

  const heat = useHeat(channel, rank, 20)
  const score = useScore(channel, rank, 20, channel === 'male')

  const heatItems = heat.data?.items ?? []
  const scoreItems = score.data?.items ?? []
  const maxHeat = heatItems[0]?.total_reads || 1
  const selectedBook = scoreItems.find(
    (book) => book.book_id === openBookId,
  )

  return (
    <div className="space-y-4">
      <section>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">题材分析</h1>
          <Badge variant="outline">
            {channel === 'female' ? '女频' : '男频'} ·{' '}
            {rank === 'read' ? '阅读榜' : '新书榜'}
          </Badge>
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground">
          品类吸量与仿写适配度，全部基于当前本地快照计算。
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-1">
          <CardHeader>
            <div>
              <CardTitle>题材热度</CardTitle>
              <CardDescription>按品类在读总量排序。</CardDescription>
            </div>
            <Flame className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pt-1">
            {heat.isLoading && <LoadingState label="正在计算品类热度…" />}
            {heat.isError && (
              <ErrorState
                message={heat.error.message}
                onRetry={() => heat.refetch()}
              />
            )}
            {heat.isSuccess && (
              <div className="space-y-3">
                {heatItems.map((item, index) => (
                  <div key={item.category}>
                    <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className={cn(
                            'grid size-5 shrink-0 place-items-center rounded-md text-[10px] font-semibold tabular-nums',
                            index < 3
                              ? 'bg-accent text-accent-foreground'
                              : 'bg-muted text-muted-foreground',
                          )}
                        >
                          {index + 1}
                        </span>
                        <span className="truncate font-medium">
                          {item.category}
                        </span>
                      </span>
                      <span className="shrink-0 tabular-nums text-muted-foreground">
                        {formatCount(item.total_reads)}
                      </span>
                    </div>
                    <div className="ml-7 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary/75"
                        style={{
                          width: `${Math.max(
                            3,
                            (item.total_reads / maxHeat) * 100,
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>仿写选书评分</CardTitle>
              <CardDescription>
                {channel === 'male'
                  ? '男频连载母本评分：体量、更新、热度、吸量、套路与金手指。'
                  : '女频短完本评分：完结度、体量、热度、吸量、套路与金手指。'}
              </CardDescription>
            </div>
            <Sparkles className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pt-1">
            {score.isLoading && <LoadingState label="正在计算仿写评分…" />}
            {score.isError && (
              <ErrorState
                message={score.error.message}
                onRetry={() => score.refetch()}
              />
            )}
            {score.isSuccess && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    <tr className="border-b border-border">
                      <th className="pb-2 pr-2 font-medium">作品</th>
                      <th className="pb-2 pr-2 font-medium">总分</th>
                      <th className="pb-2 pr-2 font-medium">完结</th>
                      <th className="pb-2 pr-2 font-medium">体量</th>
                      <th className="pb-2 pr-2 font-medium">热度</th>
                      <th className="pb-2 pr-2 font-medium">吸量</th>
                      <th className="pb-2 pr-2 font-medium">套路</th>
                      <th className="pb-2 font-medium">金手指</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {scoreItems.slice(0, 12).map((item) => (
                      <tr key={item.book_id} className="group">
                        <td className="max-w-56 py-2.5 pr-2">
                          <button
                            type="button"
                            className="block max-w-full truncate text-left font-medium hover:text-primary"
                            onClick={() => setOpenBookId(item.book_id)}
                          >
                            {item.title}
                          </button>
                          <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                            {item.category} · {formatCount(item.reads)} 在读
                          </p>
                        </td>
                        <td className="py-2.5 pr-2">
                          <Badge className="h-5 px-2 text-[10px]">
                            {item.score.toFixed(1)}
                          </Badge>
                        </td>
                        <ScoreCell value={item.breakdown.s_done} />
                        <ScoreCell value={item.breakdown.s_size} />
                        <ScoreCell value={item.breakdown.s_reads} />
                        <ScoreCell value={item.breakdown.s_heat} />
                        <ScoreCell value={item.breakdown.s_trope} />
                        <ScoreCell value={item.breakdown.s_gf} />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <BarChart3 className="size-4" />
              品类数量
            </div>
            <p className="mt-2 text-2xl font-semibold">
              {heatItems.length}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              当前榜单覆盖品类
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Star className="size-4" />
              最高评分
            </div>
            <p className="mt-2 text-2xl font-semibold">
              {scoreItems[0]?.score.toFixed(1) ?? '—'}
            </p>
            <p className="mt-1 truncate text-[11px] text-muted-foreground">
              {scoreItems[0]?.title ?? '暂无评分数据'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Flame className="size-4" />
              头部品类占比
            </div>
            <p className="mt-2 text-2xl font-semibold">
              {formatPercent(
                heatItems[0]?.total_reads ?? 0,
                heatItems.reduce((sum, item) => sum + item.total_reads, 0),
              )}
            </p>
            <p className="mt-1 truncate text-[11px] text-muted-foreground">
              {heatItems[0]?.category ?? '暂无数据'}
            </p>
          </CardContent>
        </Card>
      </section>

      <BookDetailDialog
        bookId={openBookId}
        fallback={selectedBook}
        open={Boolean(openBookId)}
        onOpenChange={(open) => {
          if (!open) setOpenBookId(null)
        }}
      />
    </div>
  )
}

function ScoreCell({ value }: { value?: number }) {
  const score = Math.max(0, Math.min(100, value ?? 0))
  return (
    <td className="py-2.5 pr-2">
      <div className="flex items-center gap-1.5">
        <div className="h-1.5 w-12 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary/65"
            style={{ width: `${score}%` }}
          />
        </div>
        <span className="w-5 text-right tabular-nums text-[10px] text-muted-foreground">
          {Math.round(score)}
        </span>
      </div>
    </td>
  )
}
