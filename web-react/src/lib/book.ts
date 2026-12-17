import type { Book, FavoriteBook } from '@/lib/api/types'

export function toFavorite(book: Book): FavoriteBook {
  return {
    book_id: book.book_id,
    title: book.title,
    author: book.author,
    category: book.category,
    reads: book.reads,
    cover: book.cover,
    status: book.status,
    chapters: book.chapters,
    gender: book.gender,
    url: book.url,
  }
}
