import { Menu, ScanLine, Search } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/ui/segmented'
import { useMeta } from '@/lib/api/queries'
import { formatDate } from '@/lib/format'
import { useUiStore, type Channel, type Rank } from '@/stores/ui'

const channels: { value: Channel; label: string }[] = [
  { value: 'female', label: '女频' },
  { value: 'male', label: '男频' },
]

const ranks: { value: Rank; label: string }[] = [
  { value: 'read', label: '阅读榜' },
  { value: 'new', label: '新书榜' },
]

export function Topbar() {
  const navigate = useNavigate()
  const meta = useMeta()
  const channel = useUiStore((state) => state.channel)
  const rank = useUiStore((state) => state.rank)
  const keyword = useUiStore((state) => state.keyword)
  const setChannel = useUiStore((state) => state.setChannel)
  const setRank = useUiStore((state) => state.setRank)
  const setKeyword = useUiStore((state) => state.setKeyword)
  const openSidebar = useUiStore((state) => state.openSidebar)

  const submitSearch = () => {
    setKeyword(keyword.trim())
    navigate('/ranks')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/88 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Button
          variant="outline"
          size="icon"
          className="lg:hidden"
          aria-label="打开侧栏"
          onClick={openSidebar}
        >
          <Menu />
        </Button>

        <div className="relative hidden w-full max-w-sm md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70" />
          <input
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') submitSearch()
            }}
            placeholder="搜索书名、作者或题材…"
            className="h-9 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm outline-none transition placeholder:text-muted-foreground/65 focus:border-primary/35 focus:ring-2 focus:ring-primary/10"
          />
        </div>

        <div className="flex-1" />

        <Badge variant="outline" className="hidden xl:inline-flex">
          数据日期 {formatDate(meta.data?.last_date)}
        </Badge>

        <div className="hidden items-center gap-2 lg:flex">
          <Segmented
            label="频道"
            value={channel}
            items={channels}
            onChange={setChannel}
          />
          <Segmented
            label="榜单"
            value={rank}
            items={ranks}
            onChange={setRank}
          />
        </div>

        <Button
          className="gap-1.5"
          onClick={() => navigate('/scrape')}
        >
          <ScanLine />
          <span className="hidden sm:inline">扫榜</span>
        </Button>
      </div>
    </header>
  )
}
