"use client"

import { useEffect, useState } from "react"
import { AlertTriangle } from "lucide-react"

import { FiltersPanel } from "../components/filters-panel"
import { ResultsTable, type MineResult } from "../components/results-table"
import {
  DEFAULT_FILTERS,
  type Filters,
  clearFilters,
  loadFilters,
  saveFilters,
} from "../lib/filters"

import { Card, CardContent } from "../components/ui/card"
import { ModeToggle } from "../components/mode-toggle"

function buildQueryForYouTube(filters: Filters) {
  const q = filters.q.trim()
  if (!filters.exactPhrase) return q

  // se já tem aspas, não mexe
  if (q.includes('"')) return q

  // se tem mais de uma palavra, coloca como frase exata
  if (q.split(/\s+/).filter(Boolean).length >= 2) {
    return `"${q}"`
  }

  return q
}

export default function HomePage() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<MineResult[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const saved = loadFilters()
    if (saved) setFilters({ ...DEFAULT_FILTERS, ...saved })
  }, [])

  function onSave() {
    saveFilters(filters)
  }

  function onLoad() {
    const saved = loadFilters()
    if (saved) setFilters({ ...DEFAULT_FILTERS, ...saved })
  }

  function onClearSaved() {
    clearFilters()
  }

  async function mine() {
    setError(null)
    setItems([])

    if (!filters.q.trim()) return

    const params = new URLSearchParams()

    // q: com opção de frase exata
    params.set("q", buildQueryForYouTube(filters))

    params.set("maxResults", "50")
    params.set("sortBy", "score")

    // search.list suportados
    if (filters.order) params.set("order", filters.order)
    if (filters.videoDuration) params.set("videoDuration", filters.videoDuration)
    if (filters.relevanceLanguage) params.set("relevanceLanguage", filters.relevanceLanguage)
    if (filters.regionCode) params.set("regionCode", filters.regionCode)

    // período
    if (filters.useDateRange && filters.dateStart) {
      params.set("publishedAfter", new Date(filters.dateStart + "T00:00:00Z").toISOString())
    }
    if (filters.useDateRange && filters.dateEnd) {
      params.set("publishedBefore", new Date(filters.dateEnd + "T23:59:59Z").toISOString())
    }

    // filtros avançados
    if (filters.minViews !== undefined) params.set("minViews", String(filters.minViews))
    if (filters.maxViews !== undefined) params.set("maxViews", String(filters.maxViews))
    if (filters.minLikes !== undefined) params.set("minLikes", String(filters.minLikes))
    if (filters.maxSubs !== undefined) params.set("maxSubs", String(filters.maxSubs))

    // NOVO: fidelidade
    params.set("strictMatch", String(filters.strictMatch !== false))
    if (filters.excludeTerms) params.set("excludeTerms", filters.excludeTerms)
    params.set("onlyMusicCategory", String(!!filters.onlyMusicCategory))

    setLoading(true)
    try {
      const res = await fetch(`/api/youtube/mine?${params.toString()}`)
      const data = await res.json()

      if (!res.ok) {
        const msg =
          typeof data?.details === "string"
            ? data.details
            : data?.error
              ? JSON.stringify(data.error)
              : "Erro ao minerar"
        setError(msg)
        return
      }

      setItems((data.items ?? []) as MineResult[])
    } catch (e: any) {
      setError(String(e?.message ?? e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="text-lg font-semibold">Hobby</div>
        <ModeToggle />
      </div>

      <FiltersPanel
        filters={filters}
        onChange={setFilters}
        onMine={mine}
        onSave={onSave}
        onLoad={onLoad}
        onClearSaved={onClearSaved}
        loading={loading}
      />

      {error ? (
        <Card className="rounded-2xl border-destructive/40">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 mt-0.5" />
            <div className="space-y-1">
              <div className="font-medium">Erro</div>
              <div className="text-sm text-muted-foreground break-words">{error}</div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <ResultsTable items={items} />
    </div>
  )
}