import { useState, useEffect } from 'react'
import {
  collection, onSnapshot, addDoc, updateDoc, deleteDoc,
  doc, query, where, orderBy, serverTimestamp,
} from 'firebase/firestore'
import { format, addDays } from 'date-fns'
import { db } from '@/lib/firebase'
import type { Frais } from '@/types'
import { stripUndefined } from '@/lib/utils'

export function useFrais(dateDebut?: string, dateFin?: string) {
  const [frais, setFrais] = useState<Frais[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let q
    if (dateDebut && dateFin) {
      q = query(
        collection(db, 'frais'),
        where('date', '>=', dateDebut),
        where('date', '<=', dateFin),
        orderBy('date', 'desc')
      )
    } else {
      q = query(collection(db, 'frais'), orderBy('date', 'desc'))
    }

    return onSnapshot(q, (snap) => {
      setFrais(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Frais)))
      setLoading(false)
    })
  }, [dateDebut, dateFin])

  const add = async (data: Omit<Frais, 'id' | 'createdAt'>) => {
    await addDoc(collection(db, 'frais'), {
      ...stripUndefined(data),
      createdAt: serverTimestamp(),
    })
  }

  const update = async (id: string, data: Partial<Frais>) => {
    await updateDoc(doc(db, 'frais', id), stripUndefined(data) as any)
  }

  const remove = async (id: string) => {
    await deleteDoc(doc(db, 'frais', id))
  }

  const total = frais.reduce((s, f) => s + f.montant, 0)

  return { frais, loading, add, update, remove, total }
}

// Assurances (frais avec dateFin) expirant dans les 3 prochains jours
export function useExpiringAssurances() {
  const [assurances, setAssurances] = useState<Frais[]>([])

  useEffect(() => {
    const today = format(new Date(), 'yyyy-MM-dd')
    const in3days = format(addDays(new Date(), 3), 'yyyy-MM-dd')

    const q = query(
      collection(db, 'frais'),
      where('dateFin', '>=', today),
      where('dateFin', '<=', in3days)
    )
    return onSnapshot(q, (snap) => {
      setAssurances(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Frais)))
    })
  }, [])

  return { assurances }
}
