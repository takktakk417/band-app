"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { onAuthStateChanged, User } from "firebase/auth"
import { auth } from "@/lib/firebase"
import { loginWithGoogle, logout } from "@/lib/auth"
import { createBand, joinBandAsMember } from "@/lib/band"

export default function Home() {
  const router = useRouter()

  const [user, setUser] = useState<User | null>(null)
  const [bandName, setBandName] = useState("")
  const [joinId, setJoinId] = useState("")

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u))
    return () => unsub()
  }, [])

  const generateId = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase()
  }

  const createBandHandler = async () => {
  if (!user) {
    alert("ログインしてね")
    return
  }

  if (!bandName.trim()) return

  const id = generateId()
  await createBand(id, bandName, user.uid)
  router.push(`/band/${id}`)
}

  const joinBand = async () => {
  if (!user) {
    alert("ログインしてね")
    return
  }

  if (!joinId.trim()) return

  await joinBandAsMember(joinId.trim(), user.uid)
  router.push(`/band/${joinId.trim()}`)
}

  return (
    <main
  style={{
    minHeight: "100vh",
    background: "#fffaf2",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    color: "#3b2f2f", // ←これ追加🔥
  }}
>
      <div
        style={{
          width: "100%",
          maxWidth: 500,
          background: "#fff",
          borderRadius: 20,
          padding: 30,
          boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
        }}
      >
        <h1 style={{ textAlign: "center", marginBottom: 20 }}>
          🎸 バンド管理アプリ
        </h1>

        {/* ログイン */}
        <div style={{ marginBottom: 20, textAlign: "center" }}>
          {user ? (
            <>
              <p style={{ marginBottom: 10 }}>
                {user.displayName || user.email}
              </p>
              <button style={softButton} onClick={logout}>
                ログアウト
              </button>
            </>
          ) : (
            <button style={primaryButton} onClick={loginWithGoogle}>
              Googleでログイン
            </button>
          )}
        </div>

        <hr style={{ margin: "20px 0" }} />

        {/* 作成 */}
        <div style={{ marginBottom: 20 }}>
          <h2>バンド作成</h2>
          <input
            style={inputStyle}
            placeholder="バンド名"
            value={bandName}
            onChange={(e) => setBandName(e.target.value)}
          />
          <button style={primaryButton} onClick={createBandHandler}>
            作成
          </button>
        </div>

        {/* 参加 */}
        <div>
          <h2>バンド参加</h2>
          <input
            style={inputStyle}
            placeholder="バンドID"
            value={joinId}
            onChange={(e) => setJoinId(e.target.value)}
          />
          <button style={primaryButton} onClick={joinBand}>
            参加
          </button>
        </div>
      </div>
    </main>
  )
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px",
  marginBottom: 10,
  borderRadius: 12,
  border: "1px solid #e7d6be",
  background: "#fffdf8",
}

const primaryButton: React.CSSProperties = {
  width: "100%",
  padding: "12px",
  borderRadius: 12,
  border: "none",
  background: "#ffcf70",
  color: "#3b2f2f", // ←追加
  fontWeight: 700,
  cursor: "pointer",
}

const softButton: React.CSSProperties = {
  padding: "10px 16px",
  borderRadius: 12,
  border: "none",
  background: "#f6e7c9",
  color: "#3b2f2f", // ←追加
  cursor: "pointer",
}