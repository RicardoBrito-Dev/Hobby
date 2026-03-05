import { NextResponse } from "next/server"
import { z } from "zod"

const MineSchema = z.object({
  q: z.string().min(1),

  maxResults: z.coerce.number().min(1).max(50).default(50),
  order: z.enum(["relevance", "date", "viewCount", "rating", "title", "videoCount"]).optional().default("viewCount"),
  videoDuration: z.enum(["any", "short", "medium", "long"]).optional().default("any"),
  regionCode: z.string().length(2).optional(),
  relevanceLanguage: z.string().optional(),
  publishedAfter: z.string().optional(),
  publishedBefore: z.string().optional(),
  pageToken: z.string().optional(),

  minViews: z.coerce.number().int().nonnegative().optional(),
  maxViews: z.coerce.number().int().nonnegative().optional(),
  minLikes: z.coerce.number().int().nonnegative().optional(),
  maxSubs: z.coerce.number().int().nonnegative().optional(),

  sortBy: z.enum(["score", "viewsPerDay", "viewCount", "likeCount", "date"]).optional().default("score"),

  // NOVO: fidelidade
  strictMatch: z.coerce.boolean().optional().default(true), // exige termos no título
  excludeTerms: z.string().optional(),
  onlyMusicCategory: z.coerce.boolean().optional().default(false),
})

async function ytFetch(url: string) {
  const res = await fetch(url, { next: { revalidate: 0 } })
  const data = await res.json()
  if (!res.ok) throw new Error(JSON.stringify(data))
  return data
}

function clampDaysSince(publishedAtIso?: string) {
  if (!publishedAtIso) return 1
  const published = new Date(publishedAtIso).getTime()
  const now = Date.now()
  const ms = Math.max(0, now - published)
  const days = Math.floor(ms / (1000 * 60 * 60 * 24))
  return Math.max(1, days)
}

function normalize(s: string) {
  return (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
}

function parseTerms(q: string) {
  const phrases = Array.from(q.matchAll(/"([^"]+)"/g)).map((m) => m[1])
  const rest = q.replace(/"[^"]+"/g, " ")
  const words = rest
    .split(/\s+/)
    .map((x) => x.trim())
    .filter(Boolean)
    .filter((w) => w !== "OR" && !w.startsWith("-") && !w.startsWith("+"))
  return { phrases, words }
}

function parseExclude(excludeTerms?: string) {
  return (excludeTerms || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map(normalize)
}

function strictTitleMatch(q: string, title: string) {
  const t = normalize(title)
  const { phrases, words } = parseTerms(q)

  // todas as frases entre aspas precisam aparecer
  for (const p of phrases) {
    if (!t.includes(normalize(p))) return false
  }

  // todas as palavras precisam aparecer
  for (const w of words) {
    if (!t.includes(normalize(w))) return false
  }

  return true
}

function computeScore(viewsPerDay: number, viewCount: number, subscriberCount: number | null) {
  const base = viewsPerDay
  if (!subscriberCount || subscriberCount <= 0) return base

  const reachRatio = viewCount / subscriberCount
  const bonus = Math.min(50_000, Math.max(0, reachRatio - 1) * 2_000)

  return base + bonus
}

export async function GET(req: Request) {
  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: "Missing YOUTUBE_API_KEY" }, { status: 500 })
  }

  const url = new URL(req.url)
  const parsed = MineSchema.safeParse(Object.fromEntries(url.searchParams))
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const p = parsed.data
  const exclude = parseExclude(p.excludeTerms)

  // 1) search.list
  const sUrl = new URL("https://www.googleapis.com/youtube/v3/search")
  sUrl.searchParams.set("part", "snippet")
  sUrl.searchParams.set("type", "video")
  sUrl.searchParams.set("q", p.q)
  sUrl.searchParams.set("maxResults", String(p.maxResults))
  sUrl.searchParams.set("order", p.order)
  sUrl.searchParams.set("videoDuration", p.videoDuration)

  if (p.regionCode) sUrl.searchParams.set("regionCode", p.regionCode)
  if (p.relevanceLanguage) sUrl.searchParams.set("relevanceLanguage", p.relevanceLanguage)
  if (p.publishedAfter) sUrl.searchParams.set("publishedAfter", p.publishedAfter)
  if (p.publishedBefore) sUrl.searchParams.set("publishedBefore", p.publishedBefore)
  if (p.pageToken) sUrl.searchParams.set("pageToken", p.pageToken)

  // NOVO: categoria música (Music = 10)
  if (p.onlyMusicCategory) sUrl.searchParams.set("videoCategoryId", "10")

  sUrl.searchParams.set("key", apiKey)

  let sData: any
  try {
    sData = await ytFetch(sUrl.toString())
  } catch (e: any) {
    return NextResponse.json(
      { error: "YouTube search error", details: String(e?.message ?? e) },
      { status: 500 }
    )
  }

  // base items (já traz descrição no snippet)
  let baseItems = (sData.items ?? [])
    .map((it: any) => ({
      videoId: it.id?.videoId as string | undefined,
      title: it.snippet?.title as string | undefined,
      description: it.snippet?.description as string | undefined,
      channelId: it.snippet?.channelId as string | undefined,
      channelTitle: it.snippet?.channelTitle as string | undefined,
      publishedAt: it.snippet?.publishedAt as string | undefined,
      thumbnail:
        it.snippet?.thumbnails?.high?.url ??
        it.snippet?.thumbnails?.medium?.url ??
        it.snippet?.thumbnails?.default?.url ??
        null,
    }))
    .filter((x: any) => !!x.videoId)

  // 1.5) filtro de fidelidade ANTES de enriquecer (economiza quota)
  if (p.strictMatch) {
    baseItems = baseItems.filter((it: any) => strictTitleMatch(p.q, it.title ?? ""))
  }

  if (exclude.length) {
    baseItems = baseItems.filter((it: any) => {
      const t = normalize(it.title ?? "")
      const d = normalize(it.description ?? "")
      return !exclude.some((bad) => t.includes(bad) || d.includes(bad))
    })
  }

  const videoIds = baseItems.map((x: any) => x.videoId).slice(0, 50)
  if (videoIds.length === 0) {
    return NextResponse.json({ nextPageToken: sData.nextPageToken ?? null, items: [] })
  }

  // 2) videos.list
  const vUrl = new URL("https://www.googleapis.com/youtube/v3/videos")
  vUrl.searchParams.set("part", "snippet,contentDetails,statistics")
  vUrl.searchParams.set("id", videoIds.join(","))
  vUrl.searchParams.set("key", apiKey)

  let vData: any
  try {
    vData = await ytFetch(vUrl.toString())
  } catch (e: any) {
    return NextResponse.json(
      { error: "YouTube videos error", details: String(e?.message ?? e) },
      { status: 500 }
    )
  }

  const videoMap = new Map<string, any>()
  for (const v of vData.items ?? []) {
    videoMap.set(v.id, {
      duration: v.contentDetails?.duration ?? null,
      viewCount: Number(v.statistics?.viewCount ?? 0),
      likeCount: Number(v.statistics?.likeCount ?? 0),
      commentCount: Number(v.statistics?.commentCount ?? 0),
    })
  }

  // 3) channels.list (sempre pega pra score + maxSubs)
  const channelSubsMap = new Map<string, number>()
  const channelIds = Array.from(new Set(baseItems.map((x: any) => x.channelId)))
    .filter(Boolean)
    .slice(0, 50)

  if (channelIds.length) {
    const cUrl = new URL("https://www.googleapis.com/youtube/v3/channels")
    cUrl.searchParams.set("part", "statistics")
    cUrl.searchParams.set("id", channelIds.join(","))
    cUrl.searchParams.set("key", apiKey)

    try {
      const cData = await ytFetch(cUrl.toString())
      for (const c of cData.items ?? []) {
        channelSubsMap.set(c.id, Number(c.statistics?.subscriberCount ?? 0))
      }
    } catch {
      // segue sem inscritos
    }
  }

  // 4) juntar + métricas + filtros avançados
  const results = baseItems
    .map((it: any) => {
      const stats = videoMap.get(it.videoId) ?? {}
      const subs = it.channelId ? channelSubsMap.get(it.channelId) : undefined

      const daysSince = clampDaysSince(it.publishedAt)
      const viewCount = stats.viewCount ?? 0
      const viewsPerDay = Math.round(viewCount / daysSince)

      const subscriberCount = typeof subs === "number" ? subs : null
      const score = Math.round(computeScore(viewsPerDay, viewCount, subscriberCount))

      return {
        videoId: it.videoId,
        title: it.title ?? "",
        channelId: it.channelId ?? "",
        channelTitle: it.channelTitle ?? "",
        publishedAt: it.publishedAt ?? "",
        thumbnail: it.thumbnail,

        duration: stats.duration ?? null,
        viewCount,
        likeCount: stats.likeCount ?? 0,
        commentCount: stats.commentCount ?? 0,
        subscriberCount,

        daysSince,
        viewsPerDay,
        score,
      }
    })
    .filter((it: any) => {
      if (p.minViews !== undefined && it.viewCount < p.minViews) return false
      if (p.maxViews !== undefined && it.viewCount > p.maxViews) return false
      if (p.minLikes !== undefined && it.likeCount < p.minLikes) return false

      if (p.maxSubs !== undefined) {
        if (typeof it.subscriberCount === "number" && it.subscriberCount > p.maxSubs) return false
      }
      return true
    })

  // 5) ordenar
  const sorted = [...results].sort((a: any, b: any) => {
    switch (p.sortBy) {
      case "viewsPerDay":
        return b.viewsPerDay - a.viewsPerDay
      case "viewCount":
        return b.viewCount - a.viewCount
      case "likeCount":
        return b.likeCount - a.likeCount
      case "date":
        return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      case "score":
      default:
        return b.score - a.score
    }
  })

  return NextResponse.json({
    nextPageToken: sData.nextPageToken ?? null,
    items: sorted,
  })
}