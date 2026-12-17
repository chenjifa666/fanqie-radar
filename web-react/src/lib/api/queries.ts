import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { apiGet, apiPost } from '@/lib/api/client'
import type {
  BookDetailResponse,
  HeatItem,
  Hotword,
  InstallStatus,
  ListResponse,
  Meta,
  Book,
  ScoreResponse,
  ScrapeStatus,
  TrendResponse,
} from '@/lib/api/types'
import type { Channel, Rank } from '@/stores/ui'

export interface BooksQuery {
  channel: Channel
  rank: Rank
  q?: string
  category?: string
  status?: string
  min_reads?: number
  sort?: 'reads' | 'pos'
  top?: number
}

export function useMeta() {
  return useQuery({
    queryKey: ['meta'],
    queryFn: () => apiGet<Meta>('/api/meta'),
  })
}

export function useBooks(params: BooksQuery) {
  return useQuery({
    queryKey: ['books', params],
    queryFn: () => apiGet<ListResponse<Book>>('/api/books', { ...params }),
    placeholderData: keepPreviousData,
  })
}

export function useBook(bookId: string | null | undefined) {
  return useQuery({
    queryKey: ['book', bookId],
    queryFn: () =>
      apiGet<BookDetailResponse>('/api/book', { book_id: bookId }),
    enabled: Boolean(bookId),
  })
}

export function useHeat(channel: Channel, rank: Rank, top = 15) {
  return useQuery({
    queryKey: ['heat', channel, rank, top],
    queryFn: () =>
      apiGet<ListResponse<HeatItem>>('/api/heat', { channel, rank, top }),
  })
}

export function useTrend(channel: Channel, rank: Rank, top = 30) {
  return useQuery({
    queryKey: ['trend', channel, rank, top],
    queryFn: () =>
      apiGet<TrendResponse>('/api/trend', { channel, rank, top }),
  })
}

export function useHotwords(channel: Channel, rank: Rank, top = 20) {
  return useQuery({
    queryKey: ['hotwords', channel, rank, top],
    queryFn: () =>
      apiGet<ListResponse<Hotword>>('/api/hotwords', { channel, rank, top }),
  })
}

export function useScore(
  channel: Channel,
  rank: Rank,
  top = 20,
  serial = false,
) {
  return useQuery({
    queryKey: ['score', channel, rank, top, serial],
    queryFn: () =>
      apiGet<ScoreResponse>('/api/score', { channel, rank, top, serial }),
  })
}

export function useScrapeStatus() {
  return useQuery({
    queryKey: ['scrape-status'],
    queryFn: () => apiGet<ScrapeStatus>('/api/scrape/status'),
    refetchInterval: (query) =>
      query.state.data?.running ? 1_500 : false,
  })
}

export function useInstallStatus() {
  return useQuery({
    queryKey: ['install-status'],
    queryFn: () => apiGet<InstallStatus>('/api/install/status'),
  })
}

export function useStartScrape() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: {
      gender: string
      rank: string
      limit: number
      sleep: number
    }) => apiPost<{ ok: boolean; msg: string }>('/api/scrape', params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scrape-status'] })
    },
  })
}

export function useRefreshData() {
  const queryClient = useQueryClient()

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['meta'] }),
      queryClient.invalidateQueries({ queryKey: ['books'] }),
      queryClient.invalidateQueries({ queryKey: ['heat'] }),
      queryClient.invalidateQueries({ queryKey: ['trend'] }),
      queryClient.invalidateQueries({ queryKey: ['hotwords'] }),
      queryClient.invalidateQueries({ queryKey: ['score'] }),
    ])
}
