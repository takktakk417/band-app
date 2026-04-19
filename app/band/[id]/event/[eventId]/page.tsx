"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
import {
  addBlock,
  deleteBlock,
  editBlock,
  watchBand,
  type EventItem,
  type ScheduleBlock,
} from "@/lib/band"

export default function EventDetailPage() {
  const params = useParams()
  const bandId = Array.isArray(params.id) ? params.id[0] : params.id
  const eventId = Array.isArray(params.eventId) ? params.eventId[0] : params.eventId

  const [event, setEvent] = useState<EventItem | null>(null)
  const [blockTitle, setBlockTitle] = useState("")
  const [blockStart, setBlockStart] = useState("")
  const [blockEnd, setBlockEnd] = useState("")
  const sortedBlocks = [...(event?.blocks || [])].sort((a, b) =>
  a.start.localeCompare(b.start)
)

  useEffect(() => {
    if (!bandId || !eventId) return

    const unsubscribe = watchBand(bandId, (data) => {
      if (!data) return

      const found = (data.events || []).find((e) => e.id === eventId)
      setEvent(found || null)
    })

    return () => unsubscribe()
  }, [bandId, eventId])



  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#fffaf2",
        color: "#3b2f2f",
        padding: 24,
      }}
    >
      <div
        style={{
          maxWidth: 900,
          margin: "0 auto",
        }}
      >
        <div
          style={{
            background: "#fff",
            borderRadius: 20,
            padding: 24,
            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
            marginBottom: 20,
          }}
        >
          <Link
            href={`/band/${bandId}`}
            style={{
              display: "inline-block",
              marginBottom: 12,
              color: "#7a6a6a",
              textDecoration: "none",
              fontWeight: 700,
            }}
          >
            ← バンドページに戻る
          </Link>

          <h1 style={{ margin: 0, fontSize: 30 }}>
            {event?.title || "読み込み中..."}
          </h1>
          <p style={{ color: "#7a6a6a", marginTop: 8 }}>
            日付: {event?.date || "-"}
          </p>
        </div>

        <section
          style={{
            background: "#fff",
            borderRadius: 20,
            padding: 24,
            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
            marginBottom: 20,
          }}
        >
          <h2 style={{ marginTop: 0, fontSize: 24 }}>ブロック追加</h2>

          <div
            style={{
              background: "#fff7e8",
              borderRadius: 16,
              padding: 16,
              display: "grid",
              gap: 10,
            }}
          >
            <input
              style={inputStyle}
              placeholder="内容（例: 集合、リハ、本番）"
              value={blockTitle}
              onChange={(e) => setBlockTitle(e.target.value)}
            />

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
              }}
            >
              <input
                style={inputStyle}
                type="time"
                value={blockStart}
                onChange={(e) => setBlockStart(e.target.value)}
              />
              <input
                style={inputStyle}
                type="time"
                value={blockEnd}
                onChange={(e) => setBlockEnd(e.target.value)}
              />
            </div>

            <button
              style={primaryButtonStyle}
              onClick={async () => {
                if (!bandId || !eventId) return
                if (!blockTitle.trim()) return
                if (!blockStart) return
                if (!blockEnd) return

                await addBlock(
                  bandId,
                  eventId,
                  blockTitle.trim(),
                  blockStart,
                  blockEnd
                )

                setBlockTitle("")
                setBlockStart("")
                setBlockEnd("")
              }}
            >
              ブロック追加
            </button>
          </div>
        </section>

        <section
          style={{
            background: "#fff",
            borderRadius: 20,
            padding: 24,
            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
          }}
        >
          <h2 style={{ marginTop: 0, fontSize: 24 }}>スケジュールブロック一覧</h2>

          {(event?.blocks || []).length === 0 ? (
            <p style={{ color: "#7a6a6a" }}>まだブロックがありません</p>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {sortedBlocks.map((block: ScheduleBlock, index) => (
                <div
                  key={block.id ?? `${block.title}-${index}`}
                  style={{
                    background: "#fffdf8",
                    border: "1px solid #f1dfc8",
                    borderRadius: 16,
                    padding: 16,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      flexWrap: "wrap",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 18 }}>
                        {block.title}
                      </div>
                      <div style={{ color: "#7a6a6a", marginTop: 6 }}>
                        {block.start} - {block.end}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button
                        style={softButtonStyle}
                        onClick={async () => {
                          if (!bandId || !eventId) return

                          const nextTitle = window.prompt("内容を編集", block.title)
                          if (!nextTitle?.trim()) return

                          const nextStart = window.prompt(
                            "開始時刻を編集 (HH:MM)",
                            block.start
                          )
                          if (!nextStart?.trim()) return

                          const nextEnd = window.prompt(
                            "終了時刻を編集 (HH:MM)",
                            block.end
                          )
                          if (!nextEnd?.trim()) return

                          await editBlock(
                            bandId,
                            eventId,
                            block.id,
                            nextTitle.trim(),
                            nextStart.trim(),
                            nextEnd.trim()
                          )
                        }}
                      >
                        編集
                      </button>

                      <button
                        style={dangerButtonStyle}
                        onClick={async () => {
                          if (!bandId || !eventId) return
                          const ok = window.confirm(`${block.title} を削除する？`)
                          if (!ok) return
                          await deleteBlock(bandId, eventId, block.id)
                        }}
                      >
                        削除
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

const inputStyle: React.CSSProperties = {
  padding: "12px 14px",
  borderRadius: 12,
  border: "1px solid #e7d6be",
  background: "#fffdf8",
  minWidth: 160,
}

const primaryButtonStyle: React.CSSProperties = {
  border: "none",
  borderRadius: 12,
  padding: "12px 16px",
  cursor: "pointer",
  background: "#ffcf70",
  color: "#3b2f2f",
  fontWeight: 700,
}

const softButtonStyle: React.CSSProperties = {
  border: "none",
  borderRadius: 12,
  padding: "10px 14px",
  cursor: "pointer",
  background: "#f6e7c9",
  color: "#3b2f2f",
  fontWeight: 700,
}

const dangerButtonStyle: React.CSSProperties = {
  border: "none",
  borderRadius: 12,
  padding: "10px 14px",
  cursor: "pointer",
  background: "#ffd3d3",
  color: "#7f1d1d",
  fontWeight: 700,
}