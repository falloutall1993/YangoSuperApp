import { Edit2, Trash2, AlertTriangle } from 'lucide-react'
import type { Frais } from '@/types'
import { formatMontant, formatDate, daysUntilExpiry } from '@/lib/utils'

interface FraisCardProps {
  frais: Frais
  onEdit: (f: Frais) => void
  onDelete: (id: string) => void
}

export function FraisCard({ frais, onEdit, onDelete }: FraisCardProps) {
  const isAssurance = frais.dateFin !== undefined
  const daysLeft = isAssurance ? daysUntilExpiry(frais.dateFin!) : null
  const isExpired = daysLeft !== null && daysLeft < 0
  const isExpiringSoon = daysLeft !== null && daysLeft >= 0 && daysLeft <= 3

  return (
    <div className={`bg-white rounded-2xl p-4 shadow-sm border ${
      isExpired ? 'border-red-200' : isExpiringSoon ? 'border-amber-200' : 'border-gray-100'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
            isExpired ? 'bg-red-50' : isExpiringSoon ? 'bg-amber-50' : 'bg-gray-50'
          }`}>
            {frais.typeFraisNom?.split(' ')[0] || '💸'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-gray-900 text-sm">
                {frais.typeFraisNom?.split(' ').slice(1).join(' ') || frais.typeFraisNom}
              </p>
              {(isExpired || isExpiringSoon) && (
                <AlertTriangle size={14} className={isExpired ? 'text-red-500' : 'text-amber-500'} />
              )}
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              {isAssurance
                ? `${formatDate(frais.date)} → ${formatDate(frais.dateFin!)}`
                : formatDate(frais.date)}
              {frais.vehiculeImmat && ` · ${frais.vehiculeImmat}`}
            </p>
            {frais.commentaire && (
              <p className="text-xs text-gray-400 italic mt-0.5 truncate max-w-[180px]">
                {frais.commentaire}
              </p>
            )}
            {isAssurance && daysLeft !== null && (
              <p className={`text-xs font-semibold mt-0.5 ${
                isExpired ? 'text-red-600' : isExpiringSoon ? 'text-amber-600' : 'text-emerald-600'
              }`}>
                {isExpired
                  ? `Expirée depuis ${Math.abs(daysLeft)} jour(s)`
                  : daysLeft === 0
                  ? "Expire aujourd'hui !"
                  : `Expire dans ${daysLeft} jour(s)`}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <p className="font-bold text-gray-900 text-sm">{formatMontant(frais.montant)}</p>
          <div className="flex gap-1">
            <button
              onClick={() => onEdit(frais)}
              className="p-1.5 rounded-lg text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
            >
              <Edit2 size={14} />
            </button>
            <button
              onClick={() => onDelete(frais.id)}
              className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
