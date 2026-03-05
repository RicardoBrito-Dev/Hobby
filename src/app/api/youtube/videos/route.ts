import { NextResponse } from "next/server";
import { z } from "zod";

const VideosSchema = z.object({
  ids: z.string().min(1), // "id1,id2,id3" (até 50)
});

export async function GET(req: Request) {
  const url = new URL(req.url);
  const parsed = VideosSchema.safeParse(Object.fromEntries(url.searchParams));

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Missing YOUTUBE_API_KEY" }, { status: 500 });

  const yt = new URL("https://www.googleapis.com/youtube/v3/videos");
  yt.searchParams.set("part", "snippet,contentDetails,statistics");
  yt.searchParams.set("id", parsed.data.ids);
  yt.searchParams.set("key", apiKey);

  const res = await fetch(yt.toString(), { next: { revalidate: 0 } });
  const data = await res.json();

  if (!res.ok) return NextResponse.json({ error: data }, { status: 500 });

  const items = (data.items ?? []).map((v: any) => ({
    videoId: v.id,
    title: v.snippet?.title,
    channelId: v.snippet?.channelId,
    channelTitle: v.snippet?.channelTitle,
    publishedAt: v.snippet?.publishedAt,
    duration: v.contentDetails?.duration, // ISO8601: PT12M34S
    viewCount: Number(v.statistics?.viewCount ?? 0),
    likeCount: Number(v.statistics?.likeCount ?? 0),
    commentCount: Number(v.statistics?.commentCount ?? 0),
    thumbnail: v.snippet?.thumbnails?.medium?.url ?? v.snippet?.thumbnails?.default?.url,
  }));

  return NextResponse.json({ items });
}