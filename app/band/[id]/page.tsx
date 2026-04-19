"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import {
  addEvent,
  addMember,
  addTransaction,
  deleteEvent,
  deleteMember,
  deleteTransaction,
  editEvent,
  editMember,
  editTransaction,
  updateBandName,
  watchBand,
  type EventItem,
  type Member,
  type Transaction,
  type TransactionType,
  type PayerType,
} from "@/lib/band"

type TabType = "members" | "schedule" | "money"

export default function BandPage() {
  const params = useParams()
  const id = Array.isArray(params.id) ? params.id[0] : params.id

  const [activeTab, setActiveTab] = useState<TabType>("members")

  const [name, setName] = useState("")
  const [members, setMembers] = useState<Member[]>([])
  const [events, setEvents] = useState<EventItem[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])

  const [newMember, setNewMember] = useState("")
  const [newEventTitle, setNewEventTitle] = useState("")
  const [newEventDate, setNewEventDate] = useState("")

  const [txTitle, setTxTitle] = useState("")
  const [txAmount, setTxAmount] = useState("")
  const [txType, setTxType] = useState<TransactionType>("expense")
  const [txPayerType, setTxPayerType] = useState<PayerType>("band")
  const [txMemberId, setTxMemberId] = useState("")
  const [txDate, setTxDate] = useState("")

  const today = new Date()
  const [currentYear, setCurrentYear] = useState(today.getFullYear())
  const [currentMonth, setCurrentMonth] = useState(today.getMonth())
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`

  useEffect(() => {
    if (!id) return

    const unsubscribe = watchBand(id, (data) => {
      if (!data) return
      setName(data.name || "")
      setMembers(data.members || [])
      setEvents(data.events || [])
      setTransactions(data.transactions || [])
    })

    return () => unsubscribe()
  }, [id])

  const totalMoney = useMemo(() => {
    return transactions.reduce((sum, tx) => {
      return tx.type === "expense" ? sum - tx.amount : sum + tx.amount
    }, 0)
  }, [transactions])

  const bandMoney = useMemo(() => {
    return transactions
      .filter((tx) => tx.payerType === "band")
      .reduce((sum, tx) => {
        return tx.type === "expense" ? sum - tx.amount : sum + tx.amount
      }, 0)
  }, [transactions])

  function memberMoney(memberId: string) {
    return transactions
      .filter((tx) => tx.memberId === memberId)
      .reduce((sum, tx) => {
        return tx.type === "expense" ? sum - tx.amount : sum + tx.amount
      }, 0)
  }

  const monthLabel = `${currentYear}年 ${currentMonth + 1}月`

  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1)
    const lastDay = new Date(currentYear, currentMonth + 1, 0)

    const startWeekday = firstDay.getDay()
    const daysInMonth = lastDay.getDate()

    const cells: Array<{
      date: string
      day: number | null
      events: EventItem[]
    }> = []

    for (let i = 0; i < startWeekday; i++) {
      cells.push({
        date: "",
        day: null,
        events: [],
      })
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`

      cells.push({
        date: dateString,
        day,
        events: events.filter((event) => event.date === dateString),
      })
    }

    while (cells.length % 7 !== 0) {
      cells.push({
        date: "",
        day: null,
        events: [],
      })
    }

    return cells
  }, [currentYear, currentMonth, events])

  function moveMonth(diff: number) {
    const next = new Date(currentYear, currentMonth + diff, 1)
    setCurrentYear(next.getFullYear())
    setCurrentMonth(next.getMonth())
  }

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
          maxWidth: 1100,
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
          <h1 style={{ margin: 0, fontSize: 32 }}>{name || "読み込み中..."}</h1>
          <p style={{ color: "#7a6a6a", marginTop: 8 }}>バンドID: {id}</p>

          <button
            style={softButtonStyle}
            onClick={async () => {
              if (!id) return
              const nextName = window.prompt("新しいバンド名", name)
              if (!nextName?.trim()) return
              await updateBandName(id, nextName.trim())
            }}
          >
            バンド名編集
          </button>
        </div>

        <div
          style={{
            display: "flex",
            gap: 12,
            marginBottom: 20,
            flexWrap: "wrap",
          }}
        >
          <TabButton
            label="メンバー管理"
            active={activeTab === "members"}
            onClick={() => setActiveTab("members")}
          />
          <TabButton
            label="スケジュール管理"
            active={activeTab === "schedule"}
            onClick={() => setActiveTab("schedule")}
          />
          <TabButton
            label="資金管理"
            active={activeTab === "money"}
            onClick={() => setActiveTab("money")}
          />
        </div>

        {activeTab === "members" && (
          <section style={cardStyle}>
            <h2 style={sectionTitleStyle}>メンバー管理</h2>

            <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
              <input
                style={inputStyle}
                placeholder="メンバー名"
                value={newMember}
                onChange={(e) => setNewMember(e.target.value)}
              />
              <button
                style={primaryButtonStyle}
                onClick={async () => {
                  if (!id) return
                  if (!newMember.trim()) return
                  await addMember(id, newMember.trim())
                  setNewMember("")
                }}
              >
                追加
              </button>
            </div>

            <div style={{ display: "grid", gap: 12 }}>
              {members.map((member, index) => (
                <div
                  key={member.id ?? `${member.name}-${index}`}
                  style={{
                    background: "#fff7e8",
                    borderRadius: 16,
                    padding: 16,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 12,
                  }}
                >
                  <strong>{member.name}</strong>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      style={softButtonStyle}
                      onClick={async () => {
                        if (!id) return
                        const nextName = window.prompt("メンバー名を編集", member.name)
                        if (!nextName?.trim()) return
                        await editMember(id, member.id, nextName.trim())
                      }}
                    >
                      編集
                    </button>
                    <button
                      style={dangerButtonStyle}
                      onClick={async () => {
                        if (!id) return
                        const ok = window.confirm(`${member.name} を削除する？`)
                        if (!ok) return
                        await deleteMember(id, member.id)
                      }}
                    >
                      削除
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "schedule" && (
  <section style={cardStyle}>
    <h2 style={sectionTitleStyle}>スケジュール管理</h2>

    <div
      style={{
        background: "#fff7e8",
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
      }}
    >
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <input
          style={inputStyle}
          placeholder="イベント名"
          value={newEventTitle}
          onChange={(e) => setNewEventTitle(e.target.value)}
        />
        <input
          style={inputStyle}
          type="date"
          value={newEventDate}
          onChange={(e) => setNewEventDate(e.target.value)}
        />
        <button
          style={primaryButtonStyle}
          onClick={async () => {
            if (!id) return
            if (!newEventTitle.trim()) return
            if (!newEventDate) return
            await addEvent(id, newEventTitle.trim(), newEventDate)
            setNewEventTitle("")
            setNewEventDate("")
          }}
        >
          イベント追加
        </button>
      </div>
    </div>

    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
        flexWrap: "wrap",
        gap: 12,
      }}
    >
      <button style={softButtonStyle} onClick={() => moveMonth(-1)}>
        ← 前の月
      </button>
      <h3 style={{ margin: 0 }}>{monthLabel}</h3>
      <button style={softButtonStyle} onClick={() => moveMonth(1)}>
        次の月 →
      </button>
    </div>

    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(7, 1fr)",
        gap: 8,
        marginBottom: 8,
        fontWeight: 700,
        color: "#7a6a6a",
      }}
    >
      {["日", "月", "火", "水", "木", "金", "土"].map((day) => (
        <div key={day} style={{ textAlign: "center" }}>
          {day}
        </div>
      ))}
    </div>

    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(7, 1fr)",
        gap: 8,
      }}
    >
      {calendarDays.map((cell, index) => (
        <div
          key={`${cell.date || "blank"}-${index}`}
          style={{
            minHeight: 140,
            background: cell.day
              ? cell.date === todayString
                ? "#fff2cc"
                : "#fffdf8"
              : "#f6efe5",
            border: cell.date === todayString ? "2px solid #ffcf70" : "1px solid #f1dfc8",
            borderRadius: 14,
            padding: 10,
            overflow: "hidden",
          }}
        >
          {cell.day && (
            <>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                  gap: 8,
                }}
              >
                <div style={{ fontWeight: 700 }}>{cell.day}</div>

                {cell.events.length > 0 && (
                  <div
                    style={{
                      fontSize: 11,
                      background: "#ffcf70",
                      color: "#3b2f2f",
                      borderRadius: 999,
                      padding: "2px 8px",
                      fontWeight: 700,
                    }}
                  >
                    {cell.events.length}件
                  </div>
                )}
              </div>

              <div style={{ display: "grid", gap: 6 }}>
                {cell.events
                  .slice()
                  .sort((a, b) => a.title.localeCompare(b.title))
                  .map((event) => (
                    <div
                      key={event.id}
                      style={{
                        background: "#ffe7b8",
                        borderRadius: 10,
                        padding: 8,
                        fontSize: 12,
                      }}
                    >
                      <Link
                        href={`/band/${id}/event/${event.id}`}
                        style={{
                          color: "#3b2f2f",
                          textDecoration: "none",
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 6,
                        }}
                      >
                        {event.title}
                      </Link>

                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          style={miniButtonStyle}
                          onClick={async () => {
                            if (!id) return
                            const nextTitle = window.prompt("イベント名を編集", event.title)
                            if (!nextTitle?.trim()) return
                            const nextDate = window.prompt("日付を編集 (YYYY-MM-DD)", event.date)
                            if (!nextDate?.trim()) return
                            await editEvent(id, event.id, nextTitle.trim(), nextDate.trim())
                          }}
                        >
                          編集
                        </button>
                        <button
                          style={miniDangerButtonStyle}
                          onClick={async () => {
                            if (!id) return
                            const ok = window.confirm(`${event.title} を削除する？`)
                            if (!ok) return
                            await deleteEvent(id, event.id)
                          }}
                        >
                          削除
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  </section>
)}
        {activeTab === "money" && (
          <section style={cardStyle}>
            <h2 style={sectionTitleStyle}>資金管理</h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: 12,
                marginBottom: 20,
              }}
            >
              <MoneyCard title="全体合計" value={totalMoney} />
              <MoneyCard title="バンド費" value={bandMoney} />
              {members.map((member, index) => (
                <MoneyCard
                  key={member.id ?? `${member.name}-${index}`}
                  title={member.name}
                  value={memberMoney(member.id)}
                />
              ))}
            </div>

            <div
              style={{
                background: "#fff7e8",
                borderRadius: 16,
                padding: 16,
                marginBottom: 20,
              }}
            >
              <h3 style={{ marginTop: 0 }}>取引追加</h3>

              <div style={{ display: "grid", gap: 10 }}>
                <input
                  style={inputStyle}
                  placeholder="内容"
                  value={txTitle}
                  onChange={(e) => setTxTitle(e.target.value)}
                />
                <input
                  style={inputStyle}
                  placeholder="金額"
                  type="number"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                />
                <input
                  style={inputStyle}
                  type="date"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                />

                <select
                  style={inputStyle}
                  value={txType}
                  onChange={(e) => setTxType(e.target.value as TransactionType)}
                >
                  <option value="expense">支出</option>
                  <option value="income">収入</option>
                </select>

                <select
                  style={inputStyle}
                  value={txPayerType}
                  onChange={(e) => {
                    const value = e.target.value as PayerType
                    setTxPayerType(value)
                    if (value === "band") setTxMemberId("")
                  }}
                >
                  <option value="band">バンド費</option>
                  <option value="member">メンバー</option>
                </select>

                {txPayerType === "member" && (
                  <select
                    style={inputStyle}
                    value={txMemberId}
                    onChange={(e) => setTxMemberId(e.target.value)}
                  >
                    <option value="">メンバー選択</option>
                    {members.map((member, index) => (
                      <option key={member.id ?? `${member.name}-${index}`} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  style={primaryButtonStyle}
                  onClick={async () => {
                    if (!id) return
                    if (!txTitle.trim()) return
                    if (!txAmount.trim()) return
                    if (!txDate) return

                    const amount = Number(txAmount)
                    if (Number.isNaN(amount)) return
                    if (txPayerType === "member" && !txMemberId) return

                    await addTransaction(id, {
                      title: txTitle.trim(),
                      amount,
                      type: txType,
                      payerType: txPayerType,
                      memberId: txPayerType === "member" ? txMemberId : null,
                      date: txDate,
                    })

                    setTxTitle("")
                    setTxAmount("")
                    setTxType("expense")
                    setTxPayerType("band")
                    setTxMemberId("")
                    setTxDate("")
                  }}
                >
                  取引追加
                </button>
              </div>
            </div>

            <div style={{ display: "grid", gap: 12 }}>
              {transactions.map((tx) => {
                const memberName = tx.memberId
                  ? members.find((m) => m.id === tx.memberId)?.name || "不明"
                  : "バンド費"

                return (
                  <div
                    key={tx.id}
                    style={{
                      background: "#fffdf8",
                      border: "1px solid #f1dfc8",
                      borderRadius: 16,
                      padding: 16,
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{tx.title}</div>
                    <div style={{ color: "#7a6a6a", marginTop: 4 }}>
                      {tx.date} / {memberName}
                    </div>
                    <div
                      style={{
                        marginTop: 8,
                        fontWeight: 700,
                        color: tx.type === "expense" ? "#d45555" : "#2e9b61",
                      }}
                    >
                      {tx.type === "expense" ? "-" : "+"}¥{tx.amount}
                    </div>

                    <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button
                        style={softButtonStyle}
                        onClick={async () => {
                          if (!id) return

                          const nextTitle = window.prompt("内容を編集", tx.title)
                          if (!nextTitle?.trim()) return

                          const nextAmountRaw = window.prompt("金額を編集", String(tx.amount))
                          if (!nextAmountRaw) return
                          const nextAmount = Number(nextAmountRaw)
                          if (Number.isNaN(nextAmount)) return

                          const nextDate = window.prompt("日付を編集 (YYYY-MM-DD)", tx.date)
                          if (!nextDate?.trim()) return

                          const nextTypeRaw = window.prompt("種類を編集 (income / expense)", tx.type)
                          if (nextTypeRaw !== "income" && nextTypeRaw !== "expense") return

                          const nextPayerRaw = window.prompt("支払い元を編集 (band / member)", tx.payerType)
                          if (nextPayerRaw !== "band" && nextPayerRaw !== "member") return

                          let nextMemberId: string | null = null

                          if (nextPayerRaw === "member") {
                            const memberList = members.map((m) => `${m.name}:${m.id}`).join("\n")
                            const chosen = window.prompt(
                              `メンバーIDを入力\n${memberList}`,
                              tx.memberId || ""
                            )
                            if (!chosen) return
                            nextMemberId = chosen
                          }

                          await editTransaction(id, tx.id, {
                            title: nextTitle.trim(),
                            amount: nextAmount,
                            type: nextTypeRaw,
                            payerType: nextPayerRaw,
                            memberId: nextPayerRaw === "member" ? nextMemberId : null,
                            date: nextDate.trim(),
                          })
                        }}
                      >
                        編集
                      </button>
                      <button
                        style={dangerButtonStyle}
                        onClick={async () => {
                          if (!id) return
                          const ok = window.confirm(`${tx.title} を削除する？`)
                          if (!ok) return
                          await deleteTransaction(id, tx.id)
                        }}
                      >
                        削除
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

function TabButton({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      style={{
        border: "none",
        borderRadius: 999,
        padding: "12px 18px",
        cursor: "pointer",
        background: active ? "#ffcf70" : "#fff",
        color: "#3b2f2f",
        fontWeight: 700,
        boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
      }}
    >
      {label}
    </button>
  )
}

function MoneyCard({ title, value }: { title: string; value: number }) {
  return (
    <div
      style={{
        background: "#fffdf8",
        borderRadius: 16,
        padding: 16,
        border: "1px solid #f1dfc8",
      }}
    >
      <div style={{ color: "#7a6a6a", marginBottom: 8 }}>{title}</div>
      <div
        style={{
          fontSize: 24,
          fontWeight: 800,
          color: value < 0 ? "#d45555" : "#2e9b61",
        }}
      >
        ¥{value}
      </div>
    </div>
  )
}

const cardStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: 20,
  padding: 24,
  boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
}

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 24,
  marginTop: 0,
  marginBottom: 20,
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

const miniButtonStyle: React.CSSProperties = {
  border: "none",
  borderRadius: 8,
  padding: "6px 10px",
  cursor: "pointer",
  background: "#f6e7c9",
  color: "#3b2f2f",
  fontSize: 12,
  fontWeight: 700,
}

const miniDangerButtonStyle: React.CSSProperties = {
  border: "none",
  borderRadius: 8,
  padding: "6px 10px",
  cursor: "pointer",
  background: "#ffd3d3",
  color: "#7f1d1d",
  fontSize: 12,
  fontWeight: 700,
}