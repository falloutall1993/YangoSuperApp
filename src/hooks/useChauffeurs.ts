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
import type { Chauffeur } from '@/types'
import { stripUndefined } from '@/lib/utils'

export function useChauffeurs() {
  const [chauffeurs, setChauffeurs] = useState<Chauffeur[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(collection(db, 'chauffeurs'), orderBy('nom'))
    return onSnapshot(q, (snap) => {
      setChauffeurs(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Chauffeur)))
      setLoading(false)
    })
  }, [])

  const add = async (data: Omit<Chauffeur, 'id' | 'createdAt' | 'updatedAt'>) => {
    await addDoc(collection(db, 'chauffeurs'), { ...stripUndefined(data), createdAt: serverTimestamp() })
  }

  const update = async (id: string, data: Partial<Chauffeur>) => {
    await updateDoc(doc(db, 'chauffeurs', id), { ...data, updatedAt: serverTimestamp() })
  }

  const remove = async (id: string) => {
    await deleteDoc(doc(db, 'chauffeurs', id))
  }

  return { chauffeurs, loading, add, update, remove }
}
