"use client"

import { Card, CardContent } from "./ui/card"
import { Badge } from "./ui/badge"
import { ExternalLink } from "lucide-react"

export type MineResult = {
  videoId: string
  title: string
  channelId: string
  channelTitle: string
  publishedAt: string
  thumbnail: string | null

  duration: string | null
  viewCount: number
  likeCount: number
  commentCount: number
  subscriberCount: number | null

  daysSince: number
  viewsPerDay: number
  score: number
}

export function ResultsTable({ items }: { items: MineResult[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map((it) => {
        const url = `https://www.youtube.com/watch?v=${it.videoId}`

        return (
          <Card
            key={it.videoId}
            className="overflow-hidden rounded-2xl hover:shadow-lg transition"
          >
            <a href={url} target="_blank" rel="noreferrer">
              {it.thumbnail && (
                <img
                  src={it.thumbnail}
                  alt=""
                  className="w-full aspect-video object-cover"
                />
              )}
            </a>

            <CardContent className="p-4 space-y-3">
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="font-medium line-clamp-2 hover:underline flex gap-2"
              >
                {it.title}
                <ExternalLink className="h-4 w-4 mt-1 shrink-0" />
              </a>

              <div className="text-sm text-muted-foreground">
                {it.channelTitle}
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">
                  {it.viewCount.toLocaleString("pt-BR")} views
                </Badge>

                <Badge variant="outline">
                  {it.viewsPerDay.toLocaleString("pt-BR")} /dia
                </Badge>

                <Badge>
                  Score {it.score.toLocaleString("pt-BR")}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                <span>👍 {it.likeCount.toLocaleString("pt-BR")}</span>
                <span>💬 {it.commentCount.toLocaleString("pt-BR")}</span>

                {typeof it.subscriberCount === "number" && (
                  <span>
                    👥 {it.subscriberCount.toLocaleString("pt-BR")}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}