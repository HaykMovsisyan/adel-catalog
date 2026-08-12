export type Lang = 'eng' | 'arm'

interface Strings {
  searchPh: string
  expand: string
  collapse: string
  all: string
  ok: string
  error: string
  empty: string
  subsystems: string
  services: string
  methods: string
  noServices: string
  noResults: string
  loading: string
  errorLoading: (msg: string) => string
  footerCounts: (n: number) => string
  langNote: string
}

// ARM strings are a placeholder pending verified Armenian copy — safe to
// replace wholesale, nothing else in the app depends on their exact wording.
export const STRINGS: Record<Lang, Strings> = {
  eng: {
    searchPh: 'Search member, subsystem or service code…',
    expand: 'Expand all',
    collapse: 'Collapse all',
    all: 'All',
    ok: 'OK',
    error: 'Error',
    empty: 'Empty',
    subsystems: 'Subsystems',
    services: 'services',
    methods: 'methods',
    noServices: 'No published services or methods.',
    noResults: 'No subsystems match your filters.',
    loading: 'Loading catalogue…',
    errorLoading: (msg) => `Could not load catalogue data: ${msg}`,
    footerCounts: (n) => `${n} subsystems shown`,
    langNote: '',
  },
  arm: {
    searchPh: 'Որոնում ըստ անդամի, ենթահամակարգի կամ ծառայության կոդի…',
    expand: 'Ընդլայնել բոլորը',
    collapse: 'Ծալել բոլորը',
    all: 'Բոլորը',
    ok: 'Աշխատում է',
    error: 'Սխալ',
    empty: 'Դատարկ',
    subsystems: 'Ենթահամակարգեր',
    services: 'ծառայություն',
    methods: 'մեթոդ',
    noServices: 'Հրապարակված ծառայություններ չկան.',
    noResults: 'Ֆիլտրին համապատասխան ենթահամակարգեր չկան.',
    loading: 'Բեռնվում է...',
    errorLoading: (msg) => `Հնարավոր չէ բեռնել տվյալները. ${msg}`,
    footerCounts: (n) => `${n} ենթահամակարգ`,
    langNote: 'Chrome only — data codes stay as-is',
  },
}
