'use client'

import { useState, useMemo } from 'react'
import type { Frais, TypeFrais, Vehicule } from '@/types'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { todayString } from '@/lib/utils'

interface FraisFormProps {
  initial?: Frais | null
  typesFrais: TypeFrais[]
  vehicules: Vehicule[]
  onSubmit: (data: Omit<Frais, 'id' | 'createdAt'>) => Promise<void>
  onCancel: () => void
}

export function FraisForm({ initial, typesFrais, vehicules, onSubmit, onCancel }: FraisFormProps) {
  const [typeFraisId, setTypeFraisId] = useState(initial?.typeFraisId || typesFrais[0]?.id || '')
  const [montant, setMontant] = useState(initial?.montant?.toString() || '')
  const [date, setDate] = useState(initial?.date || todayString())
  const [dateFin, setDateFin] = useState(initial?.dateFin || '')
  const [vehiculeId, setVehiculeId] = useState(initial?.vehiculeId || '')
  const [commentaire, setCommentaire] = useState(initial?.commentaire || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const selectedType = useMemo(
    () => typesFrais.find((t) => t.id === typeFraisId),
    [typesFrais, typeFraisId]
  )

  // Mode assurance : si le type s'appelle "Assurance" (insensible à la casse)
  const isAssurance = selectedType?.nom?.toLowerCase().includes('assurance') ?? false

  const typeOptions = typesFrais.map((t) => ({ value: t.id, label: `${t.emoji} ${t.nom}` }))
  const vehiculeOptions = [
    { value: '', label: '— Aucun véhicule —' },
    ...vehicules.map((v) => ({
      value: v.id,
      label: `${v.marque} ${v.modele} · ${v.immatriculation}`,
    })),
  ]

  const validate = () => {
    if (!montant || isNaN(Number(montant))) return 'Montant invalide'
    if (isAssurance && !dateFin) return 'Date de fin requise pour une assurance'
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const err = validate()
    if (err) { setError(err); return }
    setLoading(true)
    try {
      const selectedVehicule = vehicules.find((v) => v.id === vehiculeId)
      await onSubmit({
        typeFraisId,
        typeFraisNom: selectedType ? `${selectedType.emoji} ${selectedType.nom}` : '',
        montant: Number(montant),
        date,
        dateFin: isAssurance && dateFin ? dateFin : undefined,
        vehiculeId: vehiculeId || undefined,
        vehiculeImmat: selectedVehicule?.immatriculation || undefined,
        commentaire: commentaire.trim() || undefined,
      })
    } catch {
      setError('Erreur lors de la sauvegarde')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      <Select
        label="Type de frais"
        value={typeFraisId}
        onChange={(e) => { setTypeFraisId(e.target.value); setError('') }}
        options={typeOptions}
      />

      <Input
        label="Montant (FCFA) *"
        type="number"
        value={montant}
        onChange={(e) => { setMontant(e.target.value); setError('') }}
        placeholder="15000"
      />

      {/* Mode Assurance : date début + date fin */}
      {isAssurance ? (
        <div className="space-y-3">
          <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5">
            <p className="text-xs font-semibold text-blue-700">🛡️ Mode Assurance</p>
            <p className="text-xs text-blue-500 mt-0.5">Renseigner les dates de validité</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Date début *"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <Input
              label="Date fin *"
              type="date"
              value={dateFin}
              onChange={(e) => { setDateFin(e.target.value); setError('') }}
              error={!dateFin && error ? ' ' : undefined}
            />
          </div>
          <Input
            label="Compagnie d'assurance"
            value={commentaire}
            onChange={(e) => setCommentaire(e.target.value)}
            placeholder="NSIA, Allianz CI..."
          />
        </div>
      ) : (
        <div className="space-y-3">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Commentaire</label>
            <textarea
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              placeholder="Détails optionnels..."
              rows={2}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>
        </div>
      )}

      <Select
        label="Véhicule concerné"
        value={vehiculeId}
        onChange={(e) => setVehiculeId(e.target.value)}
        options={vehiculeOptions}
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
