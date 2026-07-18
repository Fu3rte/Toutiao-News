export const ARTICLE_CATEGORIES = [
  { value: 'tech', label: '科技' },
  { value: 'finance', label: '财经' },
  { value: 'sports', label: '体育' },
  { value: 'entertainment', label: '娱乐' },
  { value: 'world', label: '国际' },
  { value: 'education', label: '教育' },
] as const

export const FEED_CATEGORIES = [{ value: '', label: '推荐' }, ...ARTICLE_CATEGORIES] as const
