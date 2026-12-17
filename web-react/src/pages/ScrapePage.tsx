import { useEffect, useRef, useState } from 'react'
import {
  CheckCircle2,
  Database,
  FolderOpen,
  LoaderCircle,
  Play,
  RefreshCw,
  ScanLine,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Segmented } from '@/components/ui/segmented'
import {
  useInstallStatus,
  useMeta,
  useRefreshData,
  useScrapeStatus,
  useStartScrape,
} from '@/lib/api/queries'
import { formatCount } from '@/lib/format'
import { cn } from '@/lib/utils'

type ScrapeGender = '' | 'female' | 'male'
type ScrapeRank = '' | 'read' | 'new'

export function ScrapePage() {
  const meta = useMeta()
  const install = useInstallStatus()
  const status = useScrapeStatus()
  const start = useStartScrape()
  const refreshData = useRefreshData()

  const [gender, setGender] = useState<ScrapeGender>('')
  const [rank, setRank] = useState<ScrapeRank>('')
  const [limit, setLimit] = useState(30)
  const [sleep, setSleep] = useState(5)

  const logRef = useRef<HTMLDivElement>(null)
  const wasRunning = useRef(false)
  const data = status.data
  const progress = data?.progress
  const running = Boolean(data?.running)
  const pct =
    progress && progress.total_cats > 0
      ? Math.round((progress.done_cats / progress.total_cats) * 100)
      : running
        ? 3
        : 0

  useEffect(() => {
    if (!logRef.current) return
    logRef.current.scrollTop = logRef.current.scrollHeight
  }, [data?.logs.length])

  useEffect(() => {
    if (wasRunning.current && !running) {
      void refreshData()
    }
    wasRunning.current = running
  }, [running, refreshData])

  const run = async () => {
    await start.mutateAsync({ gender, rank, limit, sleep })
    void status.refetch()
  }

  return (
    <div className="space-y-4">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">扫榜采集</h1>
            <Badge variant={running ? 'success' : 'outline'}>
              {running ? '采集中' : '本地 JSON 模式'}
            </Badge>
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">
            从公开榜单页面采集数据，保存为本地快照后自动刷新看板。
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void status.refetch()
            void meta.refetch()
          }}
          disabled={status.isFetching}
        >
          <RefreshCw className={cn(status.isFetching && 'animate-spin')} />
          刷新状态
        </Button>
      </section>

      <section className="grid gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader>
            <div>
              <CardTitle>采集配置</CardTitle>
              <CardDescription>
                选择频道、榜单和每分类上限，然后启动采集。
              </CardDescription>
            </div>
            <ScanLine className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">
                  频道
                </span>
                <Segmented
                  label="采集频道"
                  value={gender}
                  items={[
                    { value: '', label: '全部' },
                    { value: 'female', label: '女频' },
                    { value: 'male', label: '男频' },
                  ]}
                  onChange={setGender}
                  className="flex w-full"
                />
              </label>

              <label className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">
                  榜单
                </span>
                <Segmented
                  label="采集榜单"
                  value={rank}
                  items={[
                    { value: '', label: '全部' },
                    { value: 'read', label: '阅读榜' },
                    { value: 'new', label: '新书榜' },
                  ]}
                  onChange={setRank}
                  className="flex w-full"
                />
              </label>

              <label className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">
                  每分类上限
                </span>
                <input
                  type="number"
                  min={5}
                  max={50}
                  value={limit}
                  onChange={(event) => setLimit(Number(event.target.value))}
                  className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary/35 focus:ring-2 focus:ring-primary/10"
                />
              </label>

              <label className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">
                  请求间隔（秒）
                </span>
                <input
                  type="number"
                  min={2}
                  max={20}
                  value={sleep}
                  onChange={(event) => setSleep(Number(event.target.value))}
                  className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary/35 focus:ring-2 focus:ring-primary/10"
                />
              </label>
            </div>

            {start.isError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                启动失败：{start.error.message}
              </div>
            )}

            <Button
              size="lg"
              className="w-full"
              disabled={running || start.isPending}
              onClick={() => void run()}
            >
              {running || start.isPending ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <Play />
              )}
              {running ? '正在采集…' : start.isPending ? '正在启动…' : '开始采集'}
            </Button>

            <p className="text-[11px] leading-relaxed text-muted-foreground">
              只采集公开榜单页中的书目元数据，数据保存在本地 `data/` 目录，不上传。
              请遵守平台条款并控制采集频率。
            </p>
          </CardContent>
        </Card>

        <div className="space-y-4 xl:col-span-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>数据环境</CardTitle>
                <CardDescription>当前本地快照与采集依赖状态。</CardDescription>
              </div>
              <Database className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="space-y-3 pt-1">
              <InfoRow
                label="快照数量"
                value={`${meta.data?.snapshots ?? 0} 份`}
              />
              <InfoRow
                label="收录作品"
                value={`${formatCount(meta.data?.books)} 本`}
              />
              <InfoRow
                label="采集模式"
                value={
                  install.data
                    ? 'HTTP 零依赖'
                    : install.isError
                      ? '状态未知'
                      : '检查中'
                }
              />
              <div className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-[11px] leading-relaxed text-emerald-800">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
                采集器使用 Python 标准库，无需额外安装浏览器驱动。
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>数据目录</CardTitle>
                <CardDescription>当前只会写入项目下的 `data/`。</CardDescription>
              </div>
              <FolderOpen className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="pt-1">
              <div className="space-y-2">
                {(meta.data?.data_dirs ?? []).map((dir) => (
                  <p
                    key={dir}
                    className="break-all rounded-lg bg-muted/50 px-2.5 py-2 font-mono text-[10px] leading-relaxed text-muted-foreground"
                  >
                    {dir}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>采集进度</CardTitle>
            <CardDescription>
              {running
                ? `已完成 ${progress?.done_cats ?? 0}/${progress?.total_cats ?? 0} 个分类`
                : data?.finished_at
                  ? '最近一次采集已结束'
                  : '尚未运行采集任务'}
            </CardDescription>
          </div>
          {data?.error ? (
            <Badge variant="warning">失败</Badge>
          ) : running ? (
            <Badge variant="success">{pct}%</Badge>
          ) : (
            <Badge variant="outline">空闲</Badge>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                'h-full rounded-full bg-primary transition-[width] duration-500',
                running && pct === 0 && 'animate-pulse',
              )}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <ProgressStat
              label="分类"
              value={`${progress?.done_cats ?? 0}/${progress?.total_cats ?? 0}`}
            />
            <ProgressStat
              label="采集书目"
              value={String(progress?.total_books ?? 0)}
            />
            <ProgressStat label="预计分类" value={String(progress?.total_cats ?? 0)} />
          </div>

          {data?.error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {data.error}
            </div>
          )}

          <div
            ref={logRef}
            className="h-56 overflow-y-auto rounded-lg border border-border bg-slate-950 p-3 font-mono text-[11px] leading-5 text-slate-300"
          >
            {data?.logs.length ? (
              data.logs.map((line, index) => (
                <p key={`${index}-${line}`} className="break-all">
                  <span className="mr-2 text-slate-500">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {line}
                </p>
              ))
            ) : (
              <p className="text-slate-500">等待采集任务启动…</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

function ProgressStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/45 px-3 py-2.5">
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums">{value}</p>
    </div>
  )
}
