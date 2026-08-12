import type { Lang } from '../i18n'
import { STRINGS } from '../i18n'

interface HeaderProps {
  instance: string
  lang: Lang
  onLangChange: (lang: Lang) => void
}

export function Header({ instance, lang, onLangChange }: HeaderProps) {
  const t = STRINGS[lang]
  return (
    <div className="top-inner">
      <div className="brand">
        <div className="mark">
          ADEL<span className="accent-dot">.</span>
        </div>
        <div className="sub">
          X-Road Service Catalogue &middot; <span className="instance-badge">{instance}</span>
        </div>
      </div>
      <div className="top-right">
        <div className="lang-toggle" role="group" aria-label="Language">
          <button className={lang === 'arm' ? 'active' : ''} onClick={() => onLangChange('arm')}>
            ARM
          </button>
          <button className={lang === 'eng' ? 'active' : ''} onClick={() => onLangChange('eng')}>
            ENG
          </button>
        </div>
        <div className="lang-note">{t.langNote}</div>
      </div>
    </div>
  )
}
