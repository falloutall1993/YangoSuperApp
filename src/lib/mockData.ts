import type { Chauffeur, Vehicule, Frais } from '@/types'
import { addDoc, collection, getDocs, deleteDoc, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase'
import { format, subDays, addDays } from 'date-fns'
import { DEFAULT_TYPES_FRAIS } from '@/hooks/useTypesFrais'

const today = format(new Date(), 'yyyy-MM-dd')
const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd')

export const MOCK_VEHICULES: Omit<Vehicule, 'id' | 'createdAt'>[] = [
  { marque: 'Toyota', modele: 'Corolla', immatriculation: 'AB 1234 CI', annee: 2020, statut: 'en_service' },
  { marque: 'Honda', modele: 'Civic', immatriculation: 'CD 5678 CI', annee: 2019, statut: 'en_service' },
  { marque: 'Renault', modele: 'Logan', immatriculation: 'EF 9012 CI', annee: 2018, statut: 'en_service' },
  { marque: 'Toyota', modele: 'Camry', immatriculation: 'GH 3456 CI', annee: 2021, statut: 'en_service' },
  { marque: 'Peugeot', modele: '207', immatriculation: 'IJ 7890 CI', annee: 2017, statut: 'en_panne' },
]

export const MOCK_CHAUFFEURS: Omit<Chauffeur, 'id' | 'createdAt' | 'updatedAt'>[] = [
  { nom: 'Moussa Konaté', telephone: '+225 07 12 34 56', montantJournalier: 10000, jourRepos: 0, statut: 'actif' },
  { nom: 'Ibrahim Traoré', telephone: '+225 05 23 45 67', montantJournalier: 8000, jourRepos: 1, statut: 'actif' },
  { nom: 'Oumar Diallo', telephone: '+225 01 34 56 78', montantJournalier: 9500, jourRepos: 2, statut: 'actif' },
  { nom: 'Seydou Coulibaly', telephone: '+225 07 45 67 89', montantJournalier: 10000, jourRepos: 3, statut: 'actif' },
  { nom: 'Amadou Sidibé', telephone: '+225 05 56 78 90', montantJournalier: 8500, jourRepos: 4, statut: 'inactif' },
]

export async function seedMockData(): Promise<void> {
  const tasks: Promise<any>[] = []

  // Types de frais par défaut
  for (const t of DEFAULT_TYPES_FRAIS) {
    tasks.push(addDoc(collection(db, 'typesFrais'), { ...t, createdAt: serverTimestamp() }))
  }

  // Véhicules
  const vehiculeIds: string[] = []
  for (const v of MOCK_VEHICULES) {
    const ref = await addDoc(collection(db, 'vehicules'), { ...v, createdAt: serverTimestamp() })
    vehiculeIds.push(ref.id)
  }

  // Chauffeurs (avec véhicules)
  for (let i = 0; i < MOCK_CHAUFFEURS.length; i++) {
    const c = MOCK_CHAUFFEURS[i]
    tasks.push(
      addDoc(collection(db, 'chauffeurs'), {
        ...c,
        vehiculeId: vehiculeIds[i] || undefined,
        createdAt: serverTimestamp(),
      })
    )
  }

  // Frais
  const mockFrais = [
    { typeFraisNom: '⛽ Carburant', montant: 15000, date: today, vehiculeImmat: 'AB 1234 CI', commentaire: 'Plein Shell' },
    { typeFraisNom: '🔧 Entretien', montant: 45000, date: yesterday, vehiculeImmat: 'CD 5678 CI', commentaire: 'Vidange + filtre' },
    {
      typeFraisNom: '🛡️ Assurance',
      montant: 150000,
      date: format(subDays(new Date(), 5), 'yyyy-MM-dd'),
      dateFin: format(addDays(new Date(), 2), 'yyyy-MM-dd'), // expire dans 2 jours
      vehiculeImmat: 'AB 1234 CI',
      commentaire: 'NSIA Assurance',
    },
    {
      typeFraisNom: '🛡️ Assurance',
      montant: 130000,
      date: format(subDays(new Date(), 60), 'yyyy-MM-dd'),
      dateFin: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
      vehiculeImmat: 'CD 5678 CI',
      commentaire: 'Allianz CI',
    },
    { typeFraisNom: '⛽ Carburant', montant: 12000, date: yesterday, vehiculeImmat: 'EF 9012 CI' },
  ]

  for (const f of mockFrais) {
    tasks.push(addDoc(collection(db, 'frais'), { ...f, typeFraisId: 'demo', createdAt: serverTimestamp() }))
  }

  await Promise.all(tasks)
}

// Supprime toutes les données de toutes les collections
export async function clearAllData(): Promise<void> {
  const COLLECTIONS = ['chauffeurs', 'versements', 'frais', 'vehicules', 'typesFrais']
  const deletions: Promise<void>[] = []

  for (const col of COLLECTIONS) {
    const snap = await getDocs(collection(db, col))
    snap.docs.forEach((d) => deletions.push(deleteDoc(d.ref)))
  }

  await Promise.all(deletions)
}
