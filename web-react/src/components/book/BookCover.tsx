import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import type { Book } from '@/lib/api/types'
import { cn } from '@/lib/utils'

const gradients = [
  'from-rose-100 to-orange-50 text-rose-700',
  'from-sky-100 to-cyan-50 text-sky-700',
  'from-violet-100 to-fuchsia-50 text-violet-700',
  'from-emerald-100 to-teal-50 text-emerald-700',
  'from-amber-100 to-yellow-50 text-amber-700',
]

function hash(value: string) {
  let result = 0
  for (const char of value) result = (result * 31 + char.charCodeAt(0)) | 0
  return Math.abs(result)
}

export function BookCover({
  book,
  className,
}: {
  book: Pick<Book, 'book_id' | 'title' | 'cover'>
  className?: string
}) {
  const [failedCover, setFailedCover] = useState<string | null>(null)
  const showImage = Boolean(book.cover) && failedCover !== book.cover

  const gradient = gradients[hash(book.book_id || book.title) % gradients.length]

  return (
    <div
      className={cn(
        'relative shrink-0 overflow-hidden rounded-lg border border-border bg-muted',
        className,
      )}
    >
      <div
        className={cn(
          'absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br px-2 text-center',
          gradient,
        )}
      >
        <BookOpen className="size-5 opacity-55" />
        <span className="mt-1 line-clamp-2 text-[10px] font-medium leading-snug opacity-80">
          {book.title}
        </span>
      </div>
      {showImage && (
        <img
          src={book.cover ?? ''}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
          onError={() => setFailedCover(book.cover ?? null)}
        />
      )}
    </div>
  )
}
