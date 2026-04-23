import { useState, useEffect } from 'react'
import {
  collection, onSnapshot, addDoc, updateDoc, deleteDoc,
  doc, query, orderBy, serverTimestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { stripUndefined } from '@/lib/utils'
import type { Vehicule } from '@/types'

export function useVehicules() {
  const [vehicules, setVehicules] = useState<Vehicule[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(collection(db, 'vehicules'), orderBy('marque'))
    return onSnapshot(q, (snap) => {
      setVehicules(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Vehicule)))
      setLoading(false)
    })
  }, [])

  const add = async (data: Omit<Vehicule, 'id' | 'createdAt'>) => {
    await addDoc(collection(db, 'vehicules'), {
      ...stripUndefined(data),
      createdAt: serverTimestamp(),
    })
  }

  const update = async (id: string, data: Partial<Vehicule>) => {
    await updateDoc(doc(db, 'vehicules', id), stripUndefined(data) as any)
  }

  const remove = async (id: string) => {
    await deleteDoc(doc(db, 'vehicules', id))
  }

  return { vehicules, loading, add, update, remove }
}
