import { Construction } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

export function PlaceholderPage({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <Badge variant="outline">待接入</Badge>
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
      </div>

      <Card>
        <CardContent className="grid min-h-72 place-items-center p-8">
          <div className="flex max-w-sm flex-col items-center text-center">
            <div className="grid size-11 place-items-center rounded-xl bg-muted text-muted-foreground">
              <Construction className="size-5" />
            </div>
            <p className="mt-4 text-sm font-medium">页面骨架已就绪</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              数据请求、筛选交互和图表将在后续阶段接入。
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
