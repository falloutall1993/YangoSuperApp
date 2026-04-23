import { ChevronRight, Moon } from 'lucide-react'
import type { Chauffeur, Versement } from '@/types'
import { StatutBadge } from '@/components/ui/Badge'
import { formatMontant, isRestDay } from '@/lib/utils'

interface VersementRowProps {
  chauffeur: Chauffeur
  versement?: Versement
  date: string
  onClick: () => void
}

export function VersementRow({ chauffeur, versement, date, onClick }: VersementRowProps) {
  const restDay = isRestDay(chauffeur, date)
  const statut = versement?.statut || (restDay ? 'repos' : 'non_paye')

  return (
    <button
      onClick={onClick}
      className="w-full bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-left active:bg-gray-50 transition-colors"
    >
      <div className="flex items-center gap-3">
        {/* Avatar */}
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 ${
            restDay ? 'bg-gray-200' : 'bg-indigo-500'
          }`}
        >
          {restDay ? (
            <Moon size={16} className="text-gray-400" />
          ) : (
            chauffeur.nom.charAt(0).toUpperCase()
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-gray-900 text-sm truncate">{chauffeur.nom}</p>
            <StatutBadge statut={statut} />
          </div>
          <div className="flex items-center justify-between mt-1">
            <p className="text-xs text-gray-400">
              Attendu: {formatMontant(versement?.montantAttendu ?? chauffeur.montantJournalier)}
            </p>
            {versement && versement.montantVerse > 0 && (
              <p className="text-xs font-semibold text-gray-600">
                Versé: {formatMontant(versement.montantVerse)}
              </p>
            )}
          </div>
          {versement?.commentaire && (
            <p className="text-xs text-gray-400 truncate mt-0.5 italic">
              {versement.commentaire}
            </p>
          )}
        </div>

        <ChevronRight size={16} className="text-gray-300 shrink-0" />
      </div>
    </button>
  )
}
