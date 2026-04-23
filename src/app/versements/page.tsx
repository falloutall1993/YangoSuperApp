'use client'

import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { format, addDays, subDays, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { AppLayout } from '@/components/layout/AppLayout'
import { VersementRow } from '@/components/versements/VersementRow'
import { VersementForm } from '@/components/versements/VersementForm'
import { Modal } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { useChauffeurs } from '@/hooks/useChauffeurs'
import { useVersements } from '@/hooks/useVersements'
import { formatMontant, todayString, isRestDay } from '@/lib/utils'
import type { Chauffeur } from '@/types'

export default function VersementsPage() {
  const [date, setDate] = useState(todayString())
  const [selectedChauffeur, setSelectedChauffeur] = useState<Chauffeur | null>(null)

  const { chauffeurs } = useChauffeurs()
  const { versements, loading, upsert, totalVerse, totalAttendu } = useVersements(date)

  const chauffeursActifs = useMemo(
    () => chauffeurs.filter((c) => c.statut === 'actif'),
    [chauffeurs]
  )

  const handlePrevDay = () => setDate(format(subDays(parseISO(date), 1), 'yyyy-MM-dd'))
  const handleNextDay = () => setDate(format(addDays(parseISO(date), 1), 'yyyy-MM-dd'))

  const isToday = date === todayString()
  const dateLabel = format(parseISO(date), 'EEE d MMM', { locale: fr })

  const handleSave = async (data: any) => {
    await upsert(data)
    setSelectedChauffeur(null)
  }

  const selectedVersement = selectedChauffeur
    ? versements.find((v) => v.chauffeurId === selectedChauffeur.id)
    : undefined

  // Compute expected total for the day
  const expectedTotal = chauffeursActifs.reduce((sum, c) => {
    return isRestDay(c, date) ? sum : sum + c.montantJournalier
  }, 0)

  const taux = expectedTotal > 0 ? Math.round((totalVerse / expectedTotal) * 100) : 0

  return (
    <AppLayout title="Versements">
      <div className="space-y-0">
        {/* Date Navigator */}
        <div className="bg-indigo-700 px-4 pb-4">
          <div className="flex items-center justify-between">
            <button
              onClick={handlePrevDay}
              className="p-2 rounded-xl text-white/80 hover:bg-white/10 transition-colors"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-indigo-200" />
              <div className="text-center">
                <p className="text-white font-bold text-base capitalize">{dateLabel}</p>
                {isToday && (
                  <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">
                    Aujourd'hui
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={handleNextDay}
              disabled={isToday}
              className="p-2 rounded-xl text-white/80 hover:bg-white/10 transition-colors disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Date input for direct selection */}
          <div className="mt-2 text-center">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              max={todayString()}
              className="bg-white/10 text-white text-xs px-3 py-1.5 rounded-lg border border-white/20 focus:outline-none cursor-pointer"
            />
          </div>
        </div>

        {/* Summary Bar */}
        <div className="bg-indigo-600 px-4 pb-4">
          <div className="bg-white/10 rounded-2xl p-3 grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-indigo-200 text-[10px] uppercase font-medium">Versé</p>
              <p className="text-white font-bold text-sm">{formatMontant(totalVerse)}</p>
            </div>
            <div>
              <p className="text-indigo-200 text-[10px] uppercase font-medium">Attendu</p>
              <p className="text-white font-bold text-sm">{formatMontant(expectedTotal)}</p>
            </div>
            <div>
              <p className="text-indigo-200 text-[10px] uppercase font-medium">Taux</p>
              <p
                className={`font-bold text-sm ${
                  taux >= 80 ? 'text-emerald-300' : taux >= 50 ? 'text-amber-300' : 'text-red-300'
                }`}
              >
                {taux}%
              </p>
            </div>
          </div>
        </div>

        {/* List */}
        <div className="p-4 space-y-3">
          {loading ? (
            <LoadingSpinner />
          ) : chauffeursActifs.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p className="text-4xl mb-3">👥</p>
              <p className="font-medium">Aucun chauffeur actif</p>
            </div>
          ) : (
            chauffeursActifs.map((c) => {
              const v = versements.find((v) => v.chauffeurId === c.id)
              return (
                <VersementRow
                  key={c.id}
                  chauffeur={c}
                  versement={v}
                  date={date}
                  onClick={() => setSelectedChauffeur(c)}
                />
              )
            })
          )}
        </div>
      </div>

      {/* Versement Modal */}
      <Modal
        isOpen={!!selectedChauffeur}
        onClose={() => setSelectedChauffeur(null)}
        title="Saisir versement"
      >
        {selectedChauffeur && (
          <VersementForm
            chauffeur={selectedChauffeur}
            versement={selectedVersement}
            date={date}
            onSubmit={handleSave}
            onCancel={() => setSelectedChauffeur(null)}
          />
        )}
      </Modal>
    </AppLayout>
  )
}
