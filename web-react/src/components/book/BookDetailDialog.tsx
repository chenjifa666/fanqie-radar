import { ExternalLink, Star } from 'lucide-react'
import { BookCover } from '@/components/book/BookCover'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Dialog } from '@/components/ui/dialog'
import type { Book } from '@/lib/api/types'
import { useBook } from '@/lib/api/queries'
import { formatCount, formatDate } from '@/lib/format'
import { useUiStore } from '@/stores/ui'
import { toFavorite } from '@/lib/book'

export function BookDetailDialog({
  bookId,
  fallback,
  open,
  onOpenChange,
}: {
  bookId: string | null
  fallback?: Book
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const detail = useBook(open ? bookId : null)
  const favorite = useUiStore((state) =>
    bookId ? state.isFavorite(bookId) : false,
  )
  const toggleFavorite = useUiStore((state) => state.toggleFavorite)
  const book = detail.data?.item ?? fallback

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={book?.title ?? '作品详情'}
      className="max-w-3xl"
    >
      {!book ? (
        <div className="grid min-h-72 place-items-center p-8 text-sm text-muted-foreground">
          {detail.isError ? '详情加载失败' : '正在加载详情…'}
        </div>
      ) : (
        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row">
            <BookCover book={book} className="h-40 w-28" />
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="pr-8 text-lg font-semibold leading-snug tracking-tight">
                    {book.title}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {book.author || '未知作者'}
                  </p>
                </div>
                <Button
                  variant={favorite ? 'secondary' : 'outline'}
                  size="sm"
                  className="shrink-0"
                  onClick={() => toggleFavorite(toFavorite(book))}
                >
                  <Star className={favorite ? 'fill-current' : undefined} />
                  {favorite ? '已收藏' : '收藏'}
                </Button>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {book.category && <Badge variant="outline">{book.category}</Badge>}
                {book.status && (
                  <Badge
                    variant={book.status.includes('完结') ? 'success' : 'warning'}
                  >
                    {book.status}
                  </Badge>
                )}
                {book.gender && (
                  <Badge variant="outline">
                    {book.gender === 'female' ? '女频' : '男频'}
                  </Badge>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Metric label="在读" value={formatCount(book.reads)} />
                <Metric label="章节" value={formatCount(book.chapters)} />
                <Metric label="套路词" value={String(book.trope_hits ?? 0)} />
                <Metric label="快照" value={formatDate(book.date)} />
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-border pt-4">
            <p className="text-xs font-medium text-muted-foreground">作品简介</p>
            <p className="mt-2 whitespace-pre-line text-sm leading-6">
              {book.intro || detail.data?.item?.intro || '暂无简介'}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
            <p className="text-[11px] text-muted-foreground">
              {book.book_id ? `book_id: ${book.book_id}` : '本地快照数据'}
            </p>
            {book.url && (
              <a
                href={book.url}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                打开原始页面
                <ExternalLink />
              </a>
            )}
          </div>
        </div>
      )}
    </Dialog>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/55 px-3 py-2">
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-xs font-semibold">{value}</p>
    </div>
  )
}
