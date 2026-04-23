'use client'

import { useState } from 'react'
import type { Chauffeur, Versement, VersementStatut } from '@/types'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { formatMontant, calculateStatut, isRestDay } from '@/lib/utils'

interface VersementFormProps {
  chauffeur: Chauffeur
  versement?: Versement
  date: string
  onSubmit: (data: Omit<Versement, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  onCancel: () => void
}

const statutOptions: { value: VersementStatut; label: string }[] = [
  { value: 'paye', label: '✅ Payé' },
  { value: 'partiel', label: '🟡 Partiel' },
  { value: 'non_paye', label: '❌ Non payé' },
  { value: 'absence_justifiee', label: '📋 Absence justifiée' },
  { value: 'absence_non_justifiee', label: '⚠️ Absence non justifiée' },
  { value: 'repos', label: '😴 Jour de repos' },
]

export function VersementForm({ chauffeur, versement, date, onSubmit, onCancel }: VersementFormProps) {
  const restDay = isRestDay(chauffeur, date)

  const [montantVerse, setMontantVerse] = useState(
    versement?.montantVerse?.toString() || (restDay ? '0' : '')
  )
  const [statut, setStatut] = useState<VersementStatut>(
    versement?.statut || (restDay ? 'repos' : 'non_paye')
  )
  const [commentaire, setCommentaire] = useState(versement?.commentaire || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const montantAttendu = versement?.montantAttendu ?? chauffeur.montantJournalier

  const handleAmountChange = (val: string) => {
    setMontantVerse(val)
    const num = Number(val)
    if (!isNaN(num) && num >= 0) {
      setStatut(calculateStatut(montantAttendu, num))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await onSubmit({
        chauffeurId: chauffeur.id,
        chauffeurNom: chauffeur.nom,
        date,
        montantAttendu,
        montantVerse: Number(montantVerse) || 0,
        statut,
        commentaire: commentaire.trim() || undefined,
      })
    } catch (err: any) {
      setError('Erreur lors de la sauvegarde. Vérifiez votre connexion.')
      console.error('Versement save error:', err)
    } finally {
      setLoading(false)
    }
  }

  const isAbsenceOrRest = ['absence_justifiee', 'absence_non_justifiee', 'repos'].includes(statut)

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
          {error}
        </div>
      )}
      {/* Chauffeur info */}
      <div className="bg-indigo-50 rounded-xl p-3 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-indigo-900">{chauffeur.nom}</p>
          <p className="text-xs text-indigo-600">
            Montant attendu: {formatMontant(montantAttendu)}
          </p>
        </div>
        {restDay && (
          <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-lg font-medium">
            Jour de repos
          </span>
        )}
      </div>

      <Select
        label="Statut"
        value={statut}
        onChange={(e) => setStatut(e.target.value as VersementStatut)}
        options={statutOptions}
      />

      {!isAbsenceOrRest && (
        <Input
          label="Montant versé (FCFA)"
          type="number"
          value={montantVerse}
          onChange={(e) => handleAmountChange(e.target.value)}
          placeholder={montantAttendu.toString()}
          hint={
            Number(montantVerse) > 0
              ? `Différence: ${formatMontant(Number(montantVerse) - montantAttendu)}`
              : undefined
          }
        />
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Commentaire</label>
        <textarea
          value={commentaire}
          onChange={(e) => setCommentaire(e.target.value)}
          placeholder="Notes optionnelles..."
          rows={2}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button variant="secondary" type="button" onClick={onCancel} fullWidth>
          Annuler
        </Button>
        <Button type="submit" loading={loading} fullWidth>
          Enregistrer
        </Button>
      </div>
    </form>
  )
}
