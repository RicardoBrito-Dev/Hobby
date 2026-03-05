export type Filters = {
  q: string

  minViews?: number
  maxViews?: number
  minLikes?: number
  maxSubs?: number

  relevanceLanguage?: string // "" ou undefined = todos
  regionCode?: string // "" ou undefined = todos

  useDateRange?: boolean
  dateStart?: string // "YYYY-MM-DD"
  dateEnd?: string   // "YYYY-MM-DD"

  order?: "viewCount" | "date" | "relevance"
  videoDuration?: "any" | "short" | "medium" | "long"

  // (FICAM ESCONDIDOS NA UI, MAS ATIVOS)
  strictMatch?: boolean
  exactPhrase?: boolean
  onlyMusicCategory?: boolean
  excludeTerms?: string
}

export const DEFAULT_FILTERS: Filters = {
  q: "",
  order: "viewCount",
  videoDuration: "any",
  // Por padrão: Brasil + PT (você pode trocar pra "todos" se preferir)
  relevanceLanguage: "pt",
  regionCode: "BR",
  useDateRange: false,

  // Fidelidade alta (escondido)
  strictMatch: true,
  exactPhrase: true,
  onlyMusicCategory: true,
  excludeTerms: "reaction,live,lyrics,sped up,nightcore,shorts,tiktok,edit,meme",
}

const STORAGE_KEY = "tubemine_filters_v3"

export function saveFilters(filters: Filters) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filters))
}

export function loadFilters(): Filters | null {
  if (typeof window === "undefined") return null
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as Filters
  } catch {
    return null
  }
}

export function clearFilters() {
  if (typeof window === "undefined") return
  localStorage.removeItem(STORAGE_KEY)
}