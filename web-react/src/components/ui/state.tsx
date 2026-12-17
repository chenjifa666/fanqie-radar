import type { LucideIcon } from 'lucide-react'
import { AlertCircle, Inbox, LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function LoadingState({
  label = '正在加载本地数据…',
  className,
}: {
  label?: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'grid min-h-48 place-items-center rounded-xl border border-dashed border-border bg-card',
        className,
      )}
    >
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin" />
        {label}
      </div>
    </div>
  )
}

export function ErrorState({
  message,
  onRetry,
  className,
}: {
  message: string
  onRetry?: () => void
  className?: string
}) {
  return (
    <div
      className={cn(
        'grid min-h-48 place-items-center rounded-xl border border-dashed border-rose-200 bg-rose-50/40 px-5',
        className,
      )}
    >
      <div className="flex max-w-md flex-col items-center text-center">
        <AlertCircle className="size-5 text-rose-500" />
        <p className="mt-2 text-sm font-medium text-rose-900">数据加载失败</p>
        <p className="mt-1 text-xs leading-relaxed text-rose-800/70">
          {message}
        </p>
        {onRetry && (
          <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
            重试
          </Button>
        )}
      </div>
    </div>
  )
}

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  className,
}: {
  title: string
  description?: string
  icon?: LucideIcon
  className?: string
}) {
  return (
    <div
      className={cn(
        'grid min-h-48 place-items-center rounded-xl border border-dashed border-border bg-muted/25 px-5',
        className,
      )}
    >
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="grid size-10 place-items-center rounded-xl bg-muted text-muted-foreground">
          <Icon className="size-4" />
        </div>
        <p className="mt-3 text-sm font-medium">{title}</p>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </div>
  )
}
