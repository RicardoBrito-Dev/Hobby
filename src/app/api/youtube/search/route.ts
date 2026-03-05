import { NextResponse } from "next/server";
import { z } from "zod";

const SearchSchema = z.object({
  q: z.string().min(1),
  maxResults: z.coerce.number().min(1).max(50).default(25),
  order: z.enum(["relevance", "date", "viewCount", "rating", "title", "videoCount"]).default("viewCount"),
  publishedAfter: z.string().optional(), // ISO date: 2025-01-01T00:00:00Z
  publishedBefore: z.string().optional(),
  regionCode: z.string().length(2).optional(), // BR, US...
  relevanceLanguage: z.string().optional(), // pt, en...
  videoDuration: z.enum(["any", "short", "medium", "long"]).default("any"),
  pageToken: z.string().optional(),
});

export async function GET(req: Request) {
  const url = new URL(req.url);
  const parsed = SearchSchema.safeParse(Object.fromEntries(url.searchParams));

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Missing YOUTUBE_API_KEY" }, { status: 500 });

  const p = parsed.data;

  const yt = new URL("https://www.googleapis.com/youtube/v3/search");
  yt.searchParams.set("part", "snippet");
  yt.searchParams.set("type", "video");
  yt.searchParams.set("q", p.q);
  yt.searchParams.set("maxResults", String(p.maxResults));
  yt.searchParams.set("order", p.order);
  yt.searchParams.set("videoDuration", p.videoDuration);

  if (p.publishedAfter) yt.searchParams.set("publishedAfter", p.publishedAfter);
  if (p.publishedBefore) yt.searchParams.set("publishedBefore", p.publishedBefore);
  if (p.regionCode) yt.searchParams.set("regionCode", p.regionCode);
  if (p.relevanceLanguage) yt.searchParams.set("relevanceLanguage", p.relevanceLanguage);
  if (p.pageToken) yt.searchParams.set("pageToken", p.pageToken);

  yt.searchParams.set("key", apiKey);

  const res = await fetch(yt.toString(), { next: { revalidate: 0 } });
  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json({ error: data }, { status: 500 });
  }

  // Retorna IDs + snippet; depois enriquecemos com /videos
  const items = (data.items ?? []).map((it: any) => ({
    videoId: it.id?.videoId,
    title: it.snippet?.title,
    channelTitle: it.snippet?.channelTitle,
    channelId: it.snippet?.channelId,
    publishedAt: it.snippet?.publishedAt,
    thumbnail: it.snippet?.thumbnails?.medium?.url ?? it.snippet?.thumbnails?.default?.url,
  }));

  return NextResponse.json({
    nextPageToken: data.nextPageToken ?? null,
    items,
  });
}