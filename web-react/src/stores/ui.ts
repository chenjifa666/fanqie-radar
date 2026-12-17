import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { FavoriteBook } from '@/lib/api/types'

export type Channel = 'female' | 'male'
export type Rank = 'read' | 'new'

interface UiState {
  channel: Channel
  rank: Rank
  keyword: string
  sidebarOpen: boolean
  favorites: FavoriteBook[]
  setChannel: (channel: Channel) => void
  setRank: (rank: Rank) => void
  setKeyword: (keyword: string) => void
  openSidebar: () => void
  closeSidebar: () => void
  toggleFavorite: (book: FavoriteBook) => void
  isFavorite: (bookId: string) => boolean
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      channel: 'female',
      rank: 'read',
      keyword: '',
      sidebarOpen: false,
      favorites: [],
      setChannel: (channel) => set({ channel }),
      setRank: (rank) => set({ rank }),
      setKeyword: (keyword) => set({ keyword }),
      openSidebar: () => set({ sidebarOpen: true }),
      closeSidebar: () => set({ sidebarOpen: false }),
      toggleFavorite: (book) =>
        set((state) => {
          const exists = state.favorites.some(
            (favorite) => favorite.book_id === book.book_id,
          )
          return {
            favorites: exists
              ? state.favorites.filter(
                  (favorite) => favorite.book_id !== book.book_id,
                )
              : [book, ...state.favorites],
          }
        }),
      isFavorite: (bookId) =>
        get().favorites.some((favorite) => favorite.book_id === bookId),
    }),
    {
      name: 'fanqie-radar-ui',
      partialize: (state) => ({
        channel: state.channel,
        rank: state.rank,
        favorites: state.favorites,
      }),
    },
  ),
)
