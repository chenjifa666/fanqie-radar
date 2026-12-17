import { useDeferredValue, useMemo, useState } from 'react'
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import { BookCard } from '@/components/book/BookCard'
import { BookDetailDialog } from '@/components/book/BookDetailDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Segmented } from '@/components/ui/segmented'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/state'
import { useBooks, useHeat } from '@/lib/api/queries'
import { toFavorite } from '@/lib/book'
import { formatCount } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/stores/ui'

type StatusFilter = '' | 'done' | 'serial'
type SortMode = 'reads' | 'pos'

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'done', label: '完结' },
  { value: 'serial', label: '连载中' },
]

const readOptions = [
  { value: 0, label: '全部在读' },
  { value: 100_000, label: '≥10万' },
  { value: 500_000, label: '≥50万' },
]

const sortOptions: { value: SortMode; label: string }[] = [
  { value: 'reads', label: '按在读' },
  { value: 'pos', label: '官方名次' },
]

export function RanksPage() {
  const channel = useUiStore((state) => state.channel)
  const rank = useUiStore((state) => state.rank)
  const keyword = useUiStore((state) => state.keyword)
  const setKeyword = useUiStore((state) => state.setKeyword)
  const favorites = useUiStore((state) => state.favorites)
  const toggleFavorite = useUiStore((state) => state.toggleFavorite)

  const categoryScope = `${channel}:${rank}`
  const [categorySelection, setCategorySelection] = useState({
    scope: categoryScope,
    value: '',
  })
  const category =
    categorySelection.scope === categoryScope ? categorySelection.value : ''
  const setCategory = (value: string) =>
    setCategorySelection({ scope: categoryScope, value })
  const [status, setStatus] = useState<StatusFilter>('')
  const [minReads, setMinReads] = useState(0)
  const [sort, setSort] = useState<SortMode>('reads')
  const [openBookId, setOpenBookId] = useState<string | null>(null)

  const deferredKeyword = useDeferredValue(keyword)
  const heat = useHeat(channel, rank, 30)
  const books = useBooks({
    channel,
    rank,
    q: deferredKeyword,
    category,
    status,
    min_reads: minReads,
    sort,
    top: 500,
  })

  const favoriteIds = useMemo(
    () => new Set(favorites.map((favorite) => favorite.book_id)),
    [favorites],
  )

  const selectedBook = books.data?.items.find(
    (book) => book.book_id === openBookId,
  )
  const categories = heat.data?.items ?? []
  const allCategoryCount = categories.reduce(
    (sum, item) => sum + item.count,
    0,
  )

  const resetFilters = () => {
    setCategory('')
    setStatus('')
    setMinReads(0)
    setSort('reads')
    setKeyword('')
  }

  const channelLabel = channel === 'female' ? '女频' : '男频'
  const rankLabel = rank === 'read' ? '阅读榜' : '新书榜'

  return (
    <div className="space-y-4">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">榜单浏览</h1>
            <Badge variant="outline">
              {channelLabel} · {rankLabel}
            </Badge>
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">
            共 {books.data?.count ?? 0} 本匹配作品，数据来自本地 JSON 快照。
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={resetFilters}>
          <RotateCcw />
          重置筛选
        </Button>
      </section>

      <Card className="p-3">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1 lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70" />
              <input
                type="search"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="搜索书名、作者或简介…"
                className="h-9 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm outline-none transition placeholder:text-muted-foreground/65 focus:border-primary/35 focus:ring-2 focus:ring-primary/10"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Segmented
                label="状态筛选"
                value={status}
                items={statusOptions}
                onChange={setStatus}
              />

              <Segmented
                label="排序"
                value={sort}
                items={sortOptions}
                onChange={setSort}
              />
            </div>

            <div className="ml-auto hidden items-center gap-2 text-xs text-muted-foreground xl:flex">
              <SlidersHorizontal className="size-3.5" />
              本地筛选
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {readOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                className={cn(
                  'h-7 rounded-full border px-2.5 text-[11px] font-medium transition-colors',
                  minReads === option.value
                    ? 'border-primary/25 bg-accent text-accent-foreground'
                    : 'border-border bg-card text-muted-foreground hover:bg-muted',
                )}
                onClick={() => setMinReads(option.value)}
              >
                {option.label}
              </button>
            ))}
            {keyword && (
              <button
                type="button"
                className="h-7 rounded-full border border-primary/25 bg-accent px-2.5 text-[11px] font-medium text-accent-foreground"
                onClick={() => setKeyword('')}
              >
                搜索：{keyword} ×
              </button>
            )}
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-card p-2">
        <CategoryTab
          label="全部"
          count={allCategoryCount}
          active={!category}
          onClick={() => setCategory('')}
        />
        {categories.map((item) => (
          <CategoryTab
            key={item.category}
            label={item.category}
            count={item.count}
            active={category === item.category}
            onClick={() => setCategory(item.category)}
          />
        ))}
      </div>

      {books.isLoading && (
        <LoadingState label="正在读取本地榜单快照…" className="min-h-72" />
      )}

      {books.isError && (
        <ErrorState
          message={books.error.message}
          onRetry={() => books.refetch()}
          className="min-h-72"
        />
      )}

      {books.isSuccess && !books.data.items.length && (
        <EmptyState
          title="没有匹配的作品"
          description="放宽搜索或筛选条件后再试。"
          className="min-h-72"
        />
      )}

      {books.isSuccess && Boolean(books.data.items.length) && (
        <section>
          <div className="mb-2.5 flex items-center gap-2">
            <h2 className="text-sm font-semibold">
              {category || '全部品类'}
            </h2>
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {books.data.count} 本 · 合计{' '}
              {formatCount(
                books.data.items.reduce(
                  (sum, book) => sum + (book.reads || 0),
                  0,
                ),
              )}{' '}
              在读
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {books.data.items.map((book) => (
              <BookCard
                key={book.book_id}
                book={book}
                favorite={favoriteIds.has(book.book_id)}
                showCategory={!category}
                onOpen={() => setOpenBookId(book.book_id)}
                onToggleFavorite={() => toggleFavorite(toFavorite(book))}
              />
            ))}
          </div>
        </section>
      )}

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

function CategoryTab({
  label,
  count,
  active,
  onClick,
}: {
  label: string
  count: number
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      data-category-tab
      aria-pressed={active}
      className={cn(
        'h-8 rounded-lg px-3 text-xs font-medium transition-colors',
        active
          ? 'bg-primary text-primary-foreground shadow-sm'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
      onClick={onClick}
    >
      {label}
      <span
        className={cn(
          'ml-1.5 tabular-nums',
          active ? 'text-primary-foreground/70' : 'text-muted-foreground/55',
        )}
      >
        {count}
      </span>
    </button>
  )
}
