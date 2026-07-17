/** Relative time in Chinese, e.g. "3分钟前", "2小时前", "昨天", "5天前". */
export function timeAgo(iso: string | null): string {
  if (!iso) return ''
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const diff = Date.now() - then
  const min = Math.floor(diff / 60000)
  if (min < 1) return '刚刚'
  if (min < 60) return `${min}分钟前`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}小时前`
  const day = Math.floor(hr / 24)
  if (day === 1) return '昨天'
  if (day < 30) return `${day}天前`
  return new Date(then).toLocaleDateString('zh-CN')
}

/** Group key for history lists: "今天" / "昨天" / "更早". */
export function dayGroup(iso: string | null): string {
  if (!iso) return '更早'
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return '更早'
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  const startOfYesterday = new Date(startOfToday.getTime() - 86400000)
  if (then >= startOfToday.getTime()) return '今天'
  if (then >= startOfYesterday.getTime()) return '昨天'
  return '更早'
}
