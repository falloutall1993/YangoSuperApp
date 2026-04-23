import { useState, useEffect } from 'react'
import {
  collection, onSnapshot, addDoc, updateDoc, deleteDoc,
  doc, query, orderBy, serverTimestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { TypeFrais } from '@/types'

export const DEFAULT_TYPES_FRAIS: Omit<TypeFrais, 'id' | 'createdAt'>[] = [
  { nom: 'Carburant', emoji: '⛽', ordre: 1 },
  { nom: 'Entretien', emoji: '🔧', ordre: 2 },
  { nom: 'Assurance', emoji: '🛡️', ordre: 3 },
  { nom: 'Réparation', emoji: '🔩', ordre: 4 },
  { nom: 'Lavage', emoji: '🚿', ordre: 5 },
  { nom: 'Autre', emoji: '📦', ordre: 6 },
]

export function useTypesFrais() {
  const [typesFrais, setTypesFrais] = useState<TypeFrais[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(collection(db, 'typesFrais'), orderBy('ordre'))
    return onSnapshot(q, (snap) => {
      setTypesFrais(snap.docs.map((d) => ({ id: d.id, ...d.data() } as TypeFrais)))
      setLoading(false)
    })
  }, [])

  const add = async (data: Omit<TypeFrais, 'id' | 'createdAt'>) => {
    const ordre = typesFrais.length + 1
    await addDoc(collection(db, 'typesFrais'), { ...data, ordre, createdAt: serverTimestamp() })
  }

  const update = async (id: string, data: Partial<TypeFrais>) => {
    await updateDoc(doc(db, 'typesFrais', id), data)
  }

  const remove = async (id: string) => {
    await deleteDoc(doc(db, 'typesFrais', id))
  }

  return { typesFrais, loading, add, update, remove }
}
