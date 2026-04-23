export interface Vehicule {
  id: string
  marque: string
  modele: string
  immatriculation: string
  annee?: number
  statut: 'disponible' | 'en_service' | 'en_panne'
  createdAt?: any
}

export interface Chauffeur {
  id: string
  nom: string
  telephone: string
  montantJournalier: number
  jourRepos: number // 0=Dim, 1=Lun, ..., 6=Sam
  statut: 'actif' | 'inactif'
  vehiculeId?: string
  createdAt?: any
  updatedAt?: any
}

export type VersementStatut =
  | 'paye'
  | 'partiel'
  | 'non_paye'
  | 'absence_justifiee'
  | 'absence_non_justifiee'
  | 'repos'

export interface Versement {
  id: string
  chauffeurId: string
  chauffeurNom: string
  date: string // YYYY-MM-DD
  montantAttendu: number
  montantVerse: number
  statut: VersementStatut
  commentaire?: string
  createdAt?: any
  updatedAt?: any
}

export interface TypeFrais {
  id: string
  nom: string
  emoji: string
  ordre?: number
  createdAt?: any
}

export interface Frais {
  id: string
  typeFraisId: string
  typeFraisNom: string
  montant: number
  date: string       // YYYY-MM-DD (date du frais ou date début pour assurance)
  dateFin?: string   // YYYY-MM-DD (uniquement pour assurance)
  vehiculeId?: string
  vehiculeImmat?: string
  commentaire?: string
  createdAt?: any
}

export interface AppConfig {
  montantJournalierDefaut: number
}

export type PeriodKey = 'mois' | '7jours' | 'trimestre'

export interface PeriodRange {
  dateDebut: string
  dateFin: string
  label: string
}
