import { useState, useEffect } from 'react'
import {
  collection, onSnapshot, setDoc, doc,
  query, where, orderBy, serverTimestamp, getDocs,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Versement } from '@/types'
import { stripUndefined } from '@/lib/utils'

// Versements pour une date précise (page Versements)
export function useVersements(dateFilter?: string) {
  const [versements, setVersements] = useState<Versement[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = dateFilter
      ? query(collection(db, 'versements'), where('date', '==', dateFilter))
      : query(collection(db, 'versements'), orderBy('date', 'desc'))

    return onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Versement))
      if (dateFilter) data.sort((a, b) => a.chauffeurNom.localeCompare(b.chauffeurNom, 'fr'))
      setVersements(data)
      setLoading(false)
    })
  }, [dateFilter])

  const upsert = async (data: Omit<Versement, 'id' | 'createdAt' | 'updatedAt'>) => {
    const docId = `${data.chauffeurId}_${data.date}`
    await setDoc(
      doc(db, 'versements', docId),
      { ...stripUndefined(data), updatedAt: serverTimestamp() },
      { merge: true }
    )
  }

  const totalVerse = versements.reduce((s, v) => s + (v.montantVerse || 0), 0)
  const totalAttendu = versements.reduce((s, v) => s + (v.montantAttendu || 0), 0)

  return { versements, loading, upsert, totalVerse, totalAttendu }
}

// Versements sur une plage de dates (dashboard, stats)
export function useVersementsRange(dateDebut: string, dateFin: string) {
  const [versements, setVersements] = useState<Versement[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!dateDebut || !dateFin) return
    const q = query(
      collection(db, 'versements'),
      where('date', '>=', dateDebut),
      where('date', '<=', dateFin)
    )
    return onSnapshot(q, (snap) => {
      setVersements(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Versement)))
      setLoading(false)
    })
  }, [dateDebut, dateFin])

  const totalVerse = versements.reduce((s, v) => s + (v.montantVerse || 0), 0)
  const totalAttendu = versements.reduce((s, v) => s + (v.montantAttendu || 0), 0)

  return { versements, loading, totalVerse, totalAttendu }
}
