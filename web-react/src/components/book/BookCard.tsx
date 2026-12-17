import { BookOpen, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { BookCover } from '@/components/book/BookCover'
import type { Book } from '@/lib/api/types'
import { formatCount } from '@/lib/format'
import { cn } from '@/lib/utils'

export function BookCard({
  book,
  favorite,
  onOpen,
  onToggleFavorite,
  showCategory = true,
}: {
  book: Book
  favorite: boolean
  onOpen: () => void
  onToggleFavorite: () => void
  showCategory?: boolean
}) {
  return (
    <Card
      data-book-id={book.book_id}
      className="group relative overflow-hidden p-3 transition-shadow hover:shadow-[0_10px_30px_rgba(15,23,42,0.08)]"
    >
      <button
        type="button"
        aria-label={favorite ? '取消收藏' : '收藏'}
        aria-pressed={favorite}
        className={cn(
          'absolute right-2.5 top-2.5 z-10 grid size-7 place-items-center rounded-full border border-border bg-card/92 text-muted-foreground shadow-sm backdrop-blur hover:text-amber-600',
          favorite && 'border-amber-200 bg-amber-50 text-amber-600',
        )}
        onClick={onToggleFavorite}
      >
        <Star className={cn('size-3.5', favorite && 'fill-current')} />
      </button>

      <div className="flex gap-3">
        <BookCover
          book={book}
          className="h-[104px] w-[76px]"
        />

        <div className="min-w-0 flex-1 pr-6">
          <button
            type="button"
            data-book-title
            className="line-clamp-2 text-left text-sm font-semibold leading-snug tracking-tight hover:text-primary"
            onClick={onOpen}
          >
            {book.title}
          </button>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {book.author || '未知作者'}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {showCategory && book.category && (
              <Badge variant="outline" className="h-5 px-2 text-[10px]">
                {book.category}
              </Badge>
            )}
            {book.status && (
              <Badge
                variant={book.status.includes('完结') ? 'success' : 'warning'}
                className="h-5 px-2 text-[10px]"
              >
                {book.status}
              </Badge>
            )}
          </div>

          <div className="mt-2.5 flex items-center gap-3 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <BookOpen className="size-3" />
              {formatCount(book.reads)} 在读
            </span>
            {Boolean(book.chapters) && (
              <span>{formatCount(book.chapters)} 章</span>
            )}
            {Boolean(book.trope_hits) && (
              <span>{book.trope_hits} 个套路词</span>
            )}
          </div>
        </div>
      </div>

      {book.intro_preview && (
        <p className="mt-3 line-clamp-2 border-t border-border/70 pt-2.5 text-[11px] leading-relaxed text-muted-foreground">
          {book.intro_preview}
        </p>
      )}
    </Card>
  )
}
