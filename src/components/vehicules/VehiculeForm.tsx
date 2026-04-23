'use client'

import { useState } from 'react'
import type { Vehicule } from '@/types'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'

interface VehiculeFormProps {
  initial?: Vehicule | null
  onSubmit: (data: Omit<Vehicule, 'id' | 'createdAt'>) => Promise<void>
  onCancel: () => void
}

const statutOptions = [
  { value: 'disponible', label: 'Disponible' },
  { value: 'en_service', label: 'En service' },
  { value: 'en_panne', label: 'En panne' },
]

export function VehiculeForm({ initial, onSubmit, onCancel }: VehiculeFormProps) {
  const [marque, setMarque] = useState(initial?.marque || '')
  const [modele, setModele] = useState(initial?.modele || '')
  const [immatriculation, setImmatriculation] = useState(initial?.immatriculation || '')
  const [annee, setAnnee] = useState(initial?.annee?.toString() || '')
  const [statut, setStatut] = useState<Vehicule['statut']>(initial?.statut || 'disponible')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const e: Record<string, string> = {}
    if (!marque.trim()) e.marque = 'Marque requise'
    if (!modele.trim()) e.modele = 'Modèle requis'
    if (!immatriculation.trim()) e.immatriculation = 'Immatriculation requise'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setLoading(true)
    try {
      await onSubmit({
        marque: marque.trim(),
        modele: modele.trim(),
        immatriculation: immatriculation.trim().toUpperCase(),
        annee: annee ? Number(annee) : undefined,
        statut,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Marque *"
          value={marque}
          onChange={(e) => setMarque(e.target.value)}
          placeholder="Toyota"
          error={errors.marque}
        />
        <Input
          label="Modèle *"
          value={modele}
          onChange={(e) => setModele(e.target.value)}
          placeholder="Corolla"
          error={errors.modele}
        />
      </div>
      <Input
        label="Immatriculation *"
        value={immatriculation}
        onChange={(e) => setImmatriculation(e.target.value)}
        placeholder="AB 1234 CI"
        error={errors.immatriculation}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Année"
          type="number"
          value={annee}
          onChange={(e) => setAnnee(e.target.value)}
          placeholder="2020"
        />
        <Select
          label="Statut"
          value={statut}
          onChange={(e) => setStatut(e.target.value as Vehicule['statut'])}
          options={statutOptions}
        />
      </div>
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
