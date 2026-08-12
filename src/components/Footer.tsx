import type { Lang } from '../i18n'
import { STRINGS } from '../i18n'

interface FooterProps {
  lang: Lang
  shownCount: number
  dataPath: string
  lastUpdated: Date | null
}

export function Footer({ lang, shownCount, dataPath, lastUpdated }: FooterProps) {
  const t = STRINGS[lang]
  return (
    <footer>
      <span>
        Source: <span className="path">{dataPath}</span>
        {lastUpdated ? ` · refreshed ${lastUpdated.toLocaleTimeString()}` : ''}
      </span>
      <span className="mono">{t.footerCounts(shownCount)}</span>
    </footer>
  )
}
