import { useState } from 'react'
import { Star } from 'lucide-react'
import { BookCard } from '@/components/book/BookCard'
import { BookDetailDialog } from '@/components/book/BookDetailDialog'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/state'
import { toFavorite } from '@/lib/book'
import { useUiStore } from '@/stores/ui'

export function FavoritesPage() {
  const favorites = useUiStore((state) => state.favorites)
  const toggleFavorite = useUiStore((state) => state.toggleFavorite)
  const [openBookId, setOpenBookId] = useState<string | null>(null)

  const selectedBook = favorites.find((book) => book.book_id === openBookId)

  return (
    <div className="space-y-4">
      <section>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">候选收藏</h1>
          <Badge variant="outline">{favorites.length} 本</Badge>
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground">
          收藏保存在浏览器 localStorage，不会上传到服务端。
        </p>
      </section>

      {favorites.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {favorites.map((book) => (
            <BookCard
              key={book.book_id}
              book={book}
              favorite
              onOpen={() => setOpenBookId(book.book_id)}
              onToggleFavorite={() => toggleFavorite(toFavorite(book))}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="还没有收藏作品"
          description="在榜单浏览页点击书籍右上角的星标即可加入候选。"
          icon={Star}
          className="min-h-64"
        />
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
