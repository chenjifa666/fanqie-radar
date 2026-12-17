export function formatCount(value: number | null | undefined) {
  const number = Number(value) || 0
  if (number >= 100_000_000) return `${(number / 100_000_000).toFixed(1)}亿`
  if (number >= 10_000) return `${(number / 10_000).toFixed(1)}万`
  return number.toLocaleString('zh-CN')
}

export function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  const compact = value.match(/\d{8}/)?.[0]
  if (!compact) return value
  return `${compact.slice(0, 4)}-${compact.slice(4, 6)}-${compact.slice(6)}`
}

export function formatPercent(value: number, total: number) {
  if (!total) return '0%'
  return `${Math.round((value / total) * 100)}%`
}
