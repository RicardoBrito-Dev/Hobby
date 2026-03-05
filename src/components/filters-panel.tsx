"use client"

import { Filters } from "../lib/filters"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { Switch } from "./ui/switch"
import { Label } from "./ui/label"
import { Separator } from "./ui/separator"
import { Bookmark, FolderOpen, Trash2, Search, SlidersHorizontal } from "lucide-react"

type Props = {
  filters: Filters
  onChange: (next: Filters) => void
  onMine: () => void
  onSave: () => void
  onLoad: () => void
  onClearSaved: () => void
  loading?: boolean
}

function toNumberOrUndef(v: string): number | undefined {
  if (v.trim() === "") return undefined
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

const LANGUAGES: Array<{ code: string; label: string }> = [
  { code: "all", label: "Todos os idiomas" },

  { code: "pt", label: "Português" },
  { code: "en", label: "Inglês" },
  { code: "es", label: "Espanhol" },
  { code: "fr", label: "Francês" },
  { code: "de", label: "Alemão" },
  { code: "it", label: "Italiano" },
  { code: "nl", label: "Holandês" },
  { code: "sv", label: "Sueco" },
  { code: "no", label: "Norueguês" },
  { code: "da", label: "Dinamarquês" },
  { code: "fi", label: "Finlandês" },
  { code: "pl", label: "Polonês" },
  { code: "cs", label: "Tcheco" },
  { code: "hu", label: "Húngaro" },
  { code: "ro", label: "Romeno" },
  { code: "el", label: "Grego" },
  { code: "tr", label: "Turco" },
  { code: "uk", label: "Ucraniano" },
  { code: "ru", label: "Russo" },

  { code: "ar", label: "Árabe" },
  { code: "he", label: "Hebraico" },
  { code: "fa", label: "Persa" },

  { code: "hi", label: "Hindi" },
  { code: "bn", label: "Bengali" },
  { code: "ur", label: "Urdu" },
  { code: "ta", label: "Tâmil" },
  { code: "te", label: "Telugu" },
  { code: "ml", label: "Malayalam" },
  { code: "mr", label: "Marathi" },

  { code: "id", label: "Indonésio" },
  { code: "ms", label: "Malaio" },
  { code: "th", label: "Tailandês" },
  { code: "vi", label: "Vietnamita" },

  { code: "ja", label: "Japonês" },
  { code: "ko", label: "Coreano" },
  { code: "zh", label: "Chinês" },

  { code: "fil", label: "Filipino" },
]

const COUNTRIES: Array<{ code: string; label: string }> = [
  { code: "all", label: "Todos os países" },

  // Américas
  { code: "BR", label: "Brasil" },
  { code: "US", label: "Estados Unidos" },
  { code: "CA", label: "Canadá" },
  { code: "MX", label: "México" },
  { code: "AR", label: "Argentina" },
  { code: "CL", label: "Chile" },
  { code: "CO", label: "Colômbia" },
  { code: "PE", label: "Peru" },

  // Europa
  { code: "GB", label: "Reino Unido" },
  { code: "IE", label: "Irlanda" },
  { code: "PT", label: "Portugal" },
  { code: "ES", label: "Espanha" },
  { code: "FR", label: "França" },
  { code: "DE", label: "Alemanha" },
  { code: "IT", label: "Itália" },
  { code: "NL", label: "Holanda" },
  { code: "BE", label: "Bélgica" },
  { code: "CH", label: "Suíça" },
  { code: "AT", label: "Áustria" },
  { code: "SE", label: "Suécia" },
  { code: "NO", label: "Noruega" },
  { code: "DK", label: "Dinamarca" },
  { code: "FI", label: "Finlândia" },
  { code: "PL", label: "Polônia" },
  { code: "CZ", label: "Tchéquia" },
  { code: "HU", label: "Hungria" },
  { code: "RO", label: "Romênia" },
  { code: "GR", label: "Grécia" },
  { code: "TR", label: "Turquia" },
  { code: "UA", label: "Ucrânia" },

  // Oriente Médio / África
  { code: "AE", label: "Emirados Árabes Unidos" },
  { code: "SA", label: "Arábia Saudita" },
  { code: "IL", label: "Israel" },
  { code: "EG", label: "Egito" },
  { code: "MA", label: "Marrocos" },
  { code: "ZA", label: "África do Sul" },

  // Ásia / Oceania
  { code: "IN", label: "Índia" },
  { code: "ID", label: "Indonésia" },
  { code: "TH", label: "Tailândia" },
  { code: "VN", label: "Vietnã" },
  { code: "PH", label: "Filipinas" },
  { code: "MY", label: "Malásia" },
  { code: "SG", label: "Singapura" },
  { code: "JP", label: "Japão" },
  { code: "KR", label: "Coreia do Sul" },
  { code: "TW", label: "Taiwan" },
  { code: "HK", label: "Hong Kong" },
  { code: "AU", label: "Austrália" },
  { code: "NZ", label: "Nova Zelândia" },
]

export function FiltersPanel({
  filters,
  onChange,
  onMine,
  onSave,
  onLoad,
  onClearSaved,
  loading,
}: Props) {
  const languageValue = filters.relevanceLanguage ? filters.relevanceLanguage : "all"
  const countryValue = filters.regionCode ? filters.regionCode : "all"

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5" />
          Filtros
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Keyword */}
        <div className="space-y-2">
          <Label>Keyword / Nicho</Label>
          <Input
            placeholder='Ex: tech house, boombap, "deep house"'
            value={filters.q}
            onChange={(e) => onChange({ ...filters, q: e.target.value })}
          />
        </div>

        <Separator />

        {/* Básicos */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Ordenar</Label>
            <Select
              value={filters.order ?? "viewCount"}
              onValueChange={(v: any) => onChange({ ...filters, order: v })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="viewCount">Mais views</SelectItem>
                <SelectItem value="date">Mais recentes</SelectItem>
                <SelectItem value="relevance">Relevância</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Duração</Label>
            <Select
              value={filters.videoDuration ?? "any"}
              onValueChange={(v: any) => onChange({ ...filters, videoDuration: v })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Qualquer</SelectItem>
                <SelectItem value="short">Curto</SelectItem>
                <SelectItem value="medium">Médio</SelectItem>
                <SelectItem value="long">Longo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Idioma</Label>
            <Select
              value={languageValue}
              onValueChange={(v) =>
                onChange({ ...filters, relevanceLanguage: v === "all" ? undefined : v })
              }
            >
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent className="max-h-72">
                {LANGUAGES.map((l) => (
                  <SelectItem key={l.code} value={l.code}>
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>País</Label>
            <Select
              value={countryValue}
              onValueChange={(v) =>
                onChange({ ...filters, regionCode: v === "all" ? undefined : v })
              }
            >
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent className="max-h-72">
                {COUNTRIES.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="text-xs text-muted-foreground">
              Dica: escolha um país pra ver onde esse estilo “tá tocando” mais forte.
            </div>
          </div>
        </div>

        <Separator />

        {/* Período */}
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <Label>Período de publicação</Label>
            <div className="text-sm text-muted-foreground">Use Data inicial e Data final (opcional)</div>
          </div>
          <div className="flex items-center gap-2">
            <Label className="text-sm text-muted-foreground">Ativar</Label>
            <Switch
              checked={!!filters.useDateRange}
              onCheckedChange={(checked) => onChange({ ...filters, useDateRange: checked })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Data inicial</Label>
            <Input
              type="date"
              disabled={!filters.useDateRange}
              value={filters.dateStart ?? ""}
              onChange={(e) => onChange({ ...filters, dateStart: e.target.value || undefined })}
            />
          </div>
          <div className="space-y-2">
            <Label>Data final</Label>
            <Input
              type="date"
              disabled={!filters.useDateRange}
              value={filters.dateEnd ?? ""}
              onChange={(e) => onChange({ ...filters, dateEnd: e.target.value || undefined })}
            />
          </div>
        </div>

        <Separator />

        {/* Avançados */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label>Views mín.</Label>
            <Input
              inputMode="numeric"
              placeholder="ex: 50000"
              value={filters.minViews ?? ""}
              onChange={(e) => onChange({ ...filters, minViews: toNumberOrUndef(e.target.value) })}
            />
          </div>

          <div className="space-y-2">
            <Label>Views máx.</Label>
            <Input
              inputMode="numeric"
              placeholder="ex: 500000"
              value={filters.maxViews ?? ""}
              onChange={(e) => onChange({ ...filters, maxViews: toNumberOrUndef(e.target.value) })}
            />
          </div>

          <div className="space-y-2">
            <Label>Likes mín.</Label>
            <Input
              inputMode="numeric"
              placeholder="ex: 1000"
              value={filters.minLikes ?? ""}
              onChange={(e) => onChange({ ...filters, minLikes: toNumberOrUndef(e.target.value) })}
            />
          </div>

          <div className="space-y-2">
            <Label>Inscritos máx.</Label>
            <Input
              inputMode="numeric"
              placeholder="ex: 20000"
              value={filters.maxSubs ?? ""}
              onChange={(e) => onChange({ ...filters, maxSubs: toNumberOrUndef(e.target.value) })}
            />
          </div>
        </div>

        <Separator />

        {/* Ações */}
        <div className="flex flex-col md:flex-row gap-2 md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            <Button onClick={onSave} variant="secondary">
              <Bookmark className="h-4 w-4 mr-2" />
              Salvar filtros
            </Button>
            <Button onClick={onLoad} variant="secondary">
              <FolderOpen className="h-4 w-4 mr-2" />
              Carregar filtros
            </Button>
            <Button onClick={onClearSaved} variant="outline">
              <Trash2 className="h-4 w-4 mr-2" />
              Limpar salvos
            </Button>
          </div>

          <Button onClick={onMine} disabled={loading || !filters.q.trim()}>
            <Search className="h-4 w-4 mr-2" />
            {loading ? "Minerando..." : "Minerar"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}