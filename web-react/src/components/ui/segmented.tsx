import { cn } from '@/lib/utils'

export function Segmented<T extends string>({
  value,
  items,
  onChange,
  label,
  className,
}: {
  value: T
  items: { value: T; label: string }[]
  onChange: (value: T) => void
  label: string
  className?: string
}) {
  return (
    <div
      aria-label={label}
      className={cn(
        'inline-flex items-center rounded-lg border border-border bg-secondary/70 p-0.5',
        className,
      )}
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-pressed={value === item.value}
          className={cn(
            'h-7 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors',
            value === item.value &&
              'bg-card text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.08)]',
          )}
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
