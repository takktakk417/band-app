import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  arrayUnion,
} from "firebase/firestore"
import { db } from "./firebase"

export type Member = {
  id: string
  name: string
}

export type ScheduleBlock = {
  id: string
  title: string
  start: string
  end: string
}

export type EventItem = {
  id: string
  title: string
  date: string
  blocks: ScheduleBlock[]
}

export type TransactionType = "income" | "expense"
export type PayerType = "band" | "member"

export type Transaction = {
  id: string
  title: string
  amount: number
  type: TransactionType
  payerType: PayerType
  memberId: string | null
  date: string
}

export type BandDoc = {
  name: string
  members: Member[]
  events: EventItem[]
  transactions: Transaction[]
}

function bandRef(id: string) {
  return doc(db, "bands", id)
}

// バンド作成
export async function createBand(id: string, name: string, ownerUid: string) {
  await setDoc(bandRef(id), {
    name,
    ownerUid,
    memberUids: [ownerUid],
    members: [],
    events: [],
    transactions: [],
  })
}

// バンド取得
export async function getBand(id: string) {
  const snap = await getDoc(bandRef(id))
  return snap.data() as BandDoc | undefined
}

export async function joinBandAsMember(bandId: string, uid: string) {
  await updateDoc(bandRef(bandId), {
    memberUids: arrayUnion(uid),
  })
}

// 常時監視
export function watchBand(
  id: string,
  callback: (data: BandDoc | undefined) => void
) {
  return onSnapshot(bandRef(id), (snap) => {
    callback(snap.data() as BandDoc | undefined)
  })
}

// --------------------
// バンド名
// --------------------
export async function updateBandName(bandId: string, name: string) {
  await updateDoc(bandRef(bandId), { name })
}

// --------------------
// メンバー
// --------------------
export async function addMember(bandId: string, name: string) {
  const snap = await getDoc(bandRef(bandId))
  const data = snap.data() as BandDoc | undefined
  if (!data) return

  const nextMembers = [
    ...(data.members || []),
    {
      id: crypto.randomUUID(),
      name,
    },
  ]

  await updateDoc(bandRef(bandId), {
    members: nextMembers,
  })
}

export async function editMember(
  bandId: string,
  memberId: string,
  name: string
) {
  const snap = await getDoc(bandRef(bandId))
  const data = snap.data() as BandDoc | undefined
  if (!data) return

  const nextMembers = (data.members || []).map((member) =>
    member.id === memberId ? { ...member, name } : member
  )

  await updateDoc(bandRef(bandId), {
    members: nextMembers,
  })
}

export async function deleteMember(bandId: string, memberId: string) {
  const snap = await getDoc(bandRef(bandId))
  const data = snap.data() as BandDoc | undefined
  if (!data) return

  const nextMembers = (data.members || []).filter(
    (member) => member.id !== memberId
  )

  const nextTransactions = (data.transactions || []).map((tx) => {
    if (tx.memberId !== memberId) return tx
    return {
      ...tx,
      payerType: "band" as const,
      memberId: null,
    }
  })

  await updateDoc(bandRef(bandId), {
    members: nextMembers,
    transactions: nextTransactions,
  })
}

// --------------------
// イベント
// --------------------
export async function addEvent(
  bandId: string,
  title: string,
  date: string
) {
  const snap = await getDoc(bandRef(bandId))
  const data = snap.data() as BandDoc | undefined
  if (!data) return

  const nextEvents = [
    ...(data.events || []),
    {
      id: crypto.randomUUID(),
      title,
      date,
      blocks: [],
    },
  ]

  await updateDoc(bandRef(bandId), {
    events: nextEvents,
  })
}

export async function editEvent(
  bandId: string,
  eventId: string,
  title: string,
  date: string
) {
  const snap = await getDoc(bandRef(bandId))
  const data = snap.data() as BandDoc | undefined
  if (!data) return

  const nextEvents = (data.events || []).map((event) =>
    event.id === eventId ? { ...event, title, date } : event
  )

  await updateDoc(bandRef(bandId), {
    events: nextEvents,
  })
}

export async function deleteEvent(
  bandId: string,
  eventId: string
) {
  const snap = await getDoc(bandRef(bandId))
  const data = snap.data() as BandDoc | undefined
  if (!data) return

  const nextEvents = (data.events || []).filter(
    (event) => event.id !== eventId
  )

  await updateDoc(bandRef(bandId), {
    events: nextEvents,
  })
}

// --------------------
// ブロック
// --------------------
export async function addBlock(
  bandId: string,
  eventId: string,
  title: string,
  start: string,
  end: string
) {
  const snap = await getDoc(bandRef(bandId))
  const data = snap.data() as BandDoc | undefined
  if (!data) return

  const nextEvents = (data.events || []).map((event) => {
    if (event.id !== eventId) return event

    return {
      ...event,
      blocks: [
        ...(event.blocks || []),
        {
          id: crypto.randomUUID(),
          title,
          start,
          end,
        },
      ],
    }
  })

  await updateDoc(bandRef(bandId), {
    events: nextEvents,
  })
}

export async function editBlock(
  bandId: string,
  eventId: string,
  blockId: string,
  title: string,
  start: string,
  end: string
) {
  const snap = await getDoc(bandRef(bandId))
  const data = snap.data() as BandDoc | undefined
  if (!data) return

  const nextEvents = (data.events || []).map((event) => {
    if (event.id !== eventId) return event

    return {
      ...event,
      blocks: (event.blocks || []).map((block) =>
        block.id === blockId ? { ...block, title, start, end } : block
      ),
    }
  })

  await updateDoc(bandRef(bandId), {
    events: nextEvents,
  })
}

export async function deleteBlock(
  bandId: string,
  eventId: string,
  blockId: string
) {
  const snap = await getDoc(bandRef(bandId))
  const data = snap.data() as BandDoc | undefined
  if (!data) return

  const nextEvents = (data.events || []).map((event) => {
    if (event.id !== eventId) return event

    return {
      ...event,
      blocks: (event.blocks || []).filter(
        (block) => block.id !== blockId
      ),
    }
  })

  await updateDoc(bandRef(bandId), {
    events: nextEvents,
  })
}

// --------------------
// 資金管理
// --------------------
export async function addTransaction(
  bandId: string,
  payload: Omit<Transaction, "id">
) {
  const snap = await getDoc(bandRef(bandId))
  const data = snap.data() as BandDoc | undefined
  if (!data) return

  const nextTransactions = [
    ...(data.transactions || []),
    {
      id: crypto.randomUUID(),
      ...payload,
    },
  ]

  await updateDoc(bandRef(bandId), {
    transactions: nextTransactions,
  })
}

export async function editTransaction(
  bandId: string,
  txId: string,
  payload: Omit<Transaction, "id">
) {
  const snap = await getDoc(bandRef(bandId))
  const data = snap.data() as BandDoc | undefined
  if (!data) return

  const nextTransactions = (data.transactions || []).map((tx) =>
    tx.id === txId ? { id: tx.id, ...payload } : tx
  )

  await updateDoc(bandRef(bandId), {
    transactions: nextTransactions,
  })
}

export async function deleteTransaction(
  bandId: string,
  txId: string
) {
  const snap = await getDoc(bandRef(bandId))
  const data = snap.data() as BandDoc | undefined
  if (!data) return

  const nextTransactions = (data.transactions || []).filter(
    (tx) => tx.id !== txId
  )

  await updateDoc(bandRef(bandId), {
    transactions: nextTransactions,
  })
}