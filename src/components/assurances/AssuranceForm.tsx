'use client'

import { useState } from 'react'
import type { Assurance } from '@/types'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { todayString } from '@/lib/utils'

interface AssuranceFormProps {
  initial?: Assurance | null
  onSubmit: (data: Omit<Assurance, 'id' | 'createdAt'>) => Promise<void>
  onCancel: () => void
}

export function AssuranceForm({ initial, onSubmit, onCancel }: AssuranceFormProps) {
  const [nomVehicule, setNomVehicule] = useState(initial?.nomVehicule || '')
  const [immatriculation, setImmatriculation] = useState(initial?.immatriculation || '')
  const [dateDebut, setDateDebut] = useState(initial?.dateDebut || todayString())
  const [dateFin, setDateFin] = useState(initial?.dateFin || '')
  const [montant, setMontant] = useState(initial?.montant?.toString() || '')
  const [commentaire, setCommentaire] = useState(initial?.commentaire || '')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const e: Record<string, string> = {}
    if (!nomVehicule.trim()) e.nomVehicule = 'Nom requis'
    if (!immatriculation.trim()) e.immatriculation = 'Immatriculation requise'
    if (!dateFin) e.dateFin = 'Date de fin requise'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    setLoading(true)
    try {
      await onSubmit({
        nomVehicule: nomVehicule.trim(),
        immatriculation: immatriculation.trim(),
        dateDebut,
        dateFin,
        montant: montant ? Number(montant) : undefined,
        commentaire: commentaire.trim() || undefined,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Nom du véhicule *"
        value={nomVehicule}
        onChange={(e) => setNomVehicule(e.target.value)}
        placeholder="Toyota Corolla"
        error={errors.nomVehicule}
      />
      <Input
        label="Immatriculation *"
        value={immatriculation}
        onChange={(e) => setImmatriculation(e.target.value)}
        placeholder="AB 1234 CI"
        error={errors.immatriculation}
      />
      <Input
        label="Date début"
        type="date"
        value={dateDebut}
        onChange={(e) => setDateDebut(e.target.value)}
      />
      <Input
        label="Date fin *"
        type="date"
        value={dateFin}
        onChange={(e) => setDateFin(e.target.value)}
        error={errors.dateFin}
      />
      <Input
        label="Montant prime (FCFA)"
        type="number"
        value={montant}
        onChange={(e) => setMontant(e.target.value)}
        placeholder="150000"
      />
      <Input
        label="Compagnie d'assurance"
        value={commentaire}
        onChange={(e) => setCommentaire(e.target.value)}
        placeholder="NSIA, Allianz..."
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
