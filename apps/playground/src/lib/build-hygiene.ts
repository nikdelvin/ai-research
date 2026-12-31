export interface ForbiddenPattern {
  readonly label: string
  readonly regex: RegExp
}

export const FORBIDDEN_PATTERNS: readonly ForbiddenPattern[] = [
  { label: 'external Google Fonts CDN', regex: /fonts\.googleapis\.com|fonts\.gstatic\.com/i },
  { label: 'external jsDelivr CDN', regex: /cdn\.jsdelivr\.net/i },
  { label: 'external unpkg CDN', regex: /unpkg\.com/i },
  { label: 'external cdnjs CDN', regex: /cdnjs\.cloudflare\.com/i },
  { label: 'local /Users/ path', regex: /\/Users\// },
  { label: 'local /home/ path', regex: /(?:^|[\s"'`(=]|file:\/\/)\/home\/[a-z0-9_-]+\//i },
  { label: 'local file:// URI', regex: /file:\/\/\//i },
  { label: 'portfolio PII (nikita stadnik)', regex: /\bnikita[\s_-]+stadnik\b/i },
  { label: 'portfolio PII (stadnik)', regex: /\bstadnik\b/i },
  { label: 'portfolio domain (nikdelv.in)', regex: /nikdelv\.in/i },
  { label: 'portfolio CV asset', regex: /nikita-stadnik-cv/i }
]

export const findForbiddenPatternHits = (text: string): readonly string[] => {
  const hits: string[] = []
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.regex.test(text)) {
      hits.push(pattern.label)
    }
  }
  return hits
}
