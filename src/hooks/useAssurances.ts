import { useState, useEffect } from 'react'
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Assurance } from '@/types'
import { stripUndefined } from '@/lib/utils'
import { daysUntilExpiry } from '@/lib/utils'

export function useAssurances() {
  const [assurances, setAssurances] = useState<Assurance[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(collection(db, 'assurances'), orderBy('dateFin'))
    return onSnapshot(q, (snap) => {
      setAssurances(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Assurance)))
      setLoading(false)
    })
  }, [])

  const add = async (data: Omit<Assurance, 'id' | 'createdAt'>) => {
    await addDoc(collection(db, 'assurances'), { ...stripUndefined(data), createdAt: serverTimestamp() })
  }

  const update = async (id: string, data: Partial<Assurance>) => {
    await updateDoc(doc(db, 'assurances', id), data)
  }

  const remove = async (id: string) => {
    await deleteDoc(doc(db, 'assurances', id))
  }

  const expiringAssurances = assurances.filter((a) => {
    const days = daysUntilExpiry(a.dateFin)
    return days >= 0 && days <= 3
  })

  return { assurances, loading, add, update, remove, expiringAssurances }
}
