'use client'

import { useState } from 'react'
import type { Chauffeur, Vehicule } from '@/types'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { JOURS_LONG } from '@/lib/utils'

interface ChauffeurFormProps {
  initial?: Chauffeur | null
  vehicules: Vehicule[]
  onSubmit: (data: Omit<Chauffeur, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  onCancel: () => void
}

const jourOptions = JOURS_LONG.map((j, i) => ({ value: i, label: j }))
const statutOptions = [
  { value: 'actif', label: 'Actif' },
  { value: 'inactif', label: 'Inactif' },
]

export function ChauffeurForm({ initial, vehicules, onSubmit, onCancel }: ChauffeurFormProps) {
  const [nom, setNom] = useState(initial?.nom || '')
  const [telephone, setTelephone] = useState(initial?.telephone || '')
  const [montantJournalier, setMontantJournalier] = useState(
    initial?.montantJournalier?.toString() || '10000'
  )
  const [jourRepos, setJourRepos] = useState(initial?.jourRepos ?? 0)
  const [vehiculeId, setVehiculeId] = useState(initial?.vehiculeId || '')
  const [statut, setStatut] = useState<'actif' | 'inactif'>(initial?.statut || 'actif')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const vehiculeOptions = [
    { value: '', label: '— Aucun véhicule —' },
    ...vehicules.map((v) => ({
      value: v.id,
      label: `${v.marque} ${v.modele} · ${v.immatriculation}`,
    })),
  ]

  const validate = () => {
    const e: Record<string, string> = {}
    if (!nom.trim()) e.nom = 'Le nom est requis'
    if (!montantJournalier || isNaN(Number(montantJournalier)))
      e.montantJournalier = 'Montant invalide'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setLoading(true)
    try {
      await onSubmit({
        nom: nom.trim(),
        telephone: telephone.trim(),
        montantJournalier: Number(montantJournalier),
        jourRepos: Number(jourRepos),
        vehiculeId: vehiculeId || undefined,
        statut,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Nom complet *"
        value={nom}
        onChange={(e) => setNom(e.target.value)}
        placeholder="Moussa Konaté"
        error={errors.nom}
      />
      <Input
        label="Téléphone"
        type="tel"
        value={telephone}
        onChange={(e) => setTelephone(e.target.value)}
        placeholder="+225 07 00 00 00"
      />
      <Input
        label="Versement journalier (FCFA) *"
        type="number"
        value={montantJournalier}
        onChange={(e) => setMontantJournalier(e.target.value)}
        placeholder="10000"
        error={errors.montantJournalier}
      />
      <Select
        label="Véhicule assigné"
        value={vehiculeId}
        onChange={(e) => setVehiculeId(e.target.value)}
        options={vehiculeOptions}
      />
      <Select
        label="Jour de repos"
        value={jourRepos}
        onChange={(e) => setJourRepos(Number(e.target.value))}
        options={jourOptions}
      />
      <Select
        label="Statut"
        value={statut}
        onChange={(e) => setStatut(e.target.value as 'actif' | 'inactif')}
        options={statutOptions}
      />
      <div className="flex gap-3 pt-2">
        <Button variant="secondary" type="button" onClick={onCancel} fullWidth>
          Annuler
        </Button>
        <Button type="submit" loading={loading} fullWidth>
          {initial ? 'Modifier' : 'Ajouter'}
        </Button>
      </div>
    </form>
  )
}
