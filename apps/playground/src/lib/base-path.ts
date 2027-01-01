export const normalizeBasePath = (raw: string | undefined): string => {
  if (!raw) return '/'
  const trimmed = raw.trim().replace(/^\/+|\/+$/g, '')
  return trimmed.length === 0 ? '/' : `/${trimmed}`
}

export const getBasePath = (): string => {
  const viteBase: string | undefined = import.meta.env.BASE_URL
  if (typeof viteBase === 'string' && viteBase.length > 0) {
    return normalizeBasePath(viteBase)
  }
  const envBase = typeof process !== 'undefined' ? process.env.ASTRO_BASE : undefined
  return normalizeBasePath(envBase)
}

export const withBase = (path: string, baseOverride?: string): string => {
  if (!path.startsWith('/') || path.startsWith('//')) return path
  const base = normalizeBasePath(baseOverride ?? getBasePath())
  if (base === '/') return path
  if (path === base || path.startsWith(`${base}/`) || path.startsWith(`${base}?`) || path.startsWith(`${base}#`)) {
    return path
  }
  if (path === '/') return `${base}/`
  return `${base}${path}`
}
