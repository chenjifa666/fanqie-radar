export interface Book {
  book_id: string
  title: string
  author?: string | null
  category?: string | null
  reads?: number | null
  status?: string | null
  chapters?: number | null
  url?: string | null
  gender?: string | null
  date?: string | null
  cover?: string | null
  intro_preview?: string | null
  intro?: string | null
  trope_hits?: number | null
  rank_pos?: number | null
}

export type FavoriteBook = Pick<
  Book,
  | 'book_id'
  | 'title'
  | 'author'
  | 'category'
  | 'reads'
  | 'cover'
  | 'status'
  | 'chapters'
  | 'gender'
  | 'url'
>

export interface Meta {
  available: boolean
  snapshots: number
  books: number
  with_book_id: number
  last_date: string
  data_dirs: string[]
}

export interface ListResponse<T> {
  count: number
  items: T[]
}

export interface HeatItem {
  category: string
  count: number
  total_reads: number
  avg_reads: number
}

export interface Hotword {
  word: string
  count: number
}

export interface TrendEntered {
  title: string
  book_id: string
  now_pos: number
  reads: number
}

export interface TrendDropped {
  title: string
  book_id: string
  prev_pos: number
  prev_reads: number
}

export interface TrendMoved {
  title: string
  book_id: string
  prev_pos: number
  now_pos: number
  delta_pos: number
  reads: number
  delta_reads: number
}

export interface TrendResponse {
  available: boolean
  hint?: string
  now_date?: string
  prev_date?: string
  entered?: TrendEntered[]
  dropped?: TrendDropped[]
  moved?: TrendMoved[]
  summary?: {
    now_count: number
    prev_count: number
    entered: number
    dropped: number
    moved: number
  }
}

export interface ScoreBreakdown {
  s_done?: number
  s_size?: number
  s_reads?: number
  s_heat?: number
  s_trope?: number
  s_gf?: number
  s_stable?: number
}

export interface ScoreItem extends Book {
  score: number
  breakdown: ScoreBreakdown
  trope_hits: number
  gf_hits: number
}

export interface ScoreResponse {
  count: number
  serial: boolean
  items: ScoreItem[]
}

export interface BookDetailResponse {
  available: boolean
  hint?: string
  item?: Book
}

export interface ScrapeProgress {
  total_cats: number
  done_cats: number
  total_books: number
}

export interface ScrapeStatus {
  running: boolean
  logs: string[]
  log_count: number
  started_at: number
  finished_at: number
  error: string
  progress: ScrapeProgress
}

export interface InstallStatus {
  running: boolean
  done: boolean
  logs: string[]
  log_count: number
  error: string
  playwright: boolean
  chromium: boolean
}
