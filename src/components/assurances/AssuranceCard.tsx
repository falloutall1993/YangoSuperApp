import { Edit2, Trash2, AlertTriangle, CheckCircle } from 'lucide-react'
import type { Assurance } from '@/types'
import { formatMontant, formatDate, daysUntilExpiry } from '@/lib/utils'

interface AssuranceCardProps {
  assurance: Assurance
  onEdit: (a: Assurance) => void
  onDelete: (id: string) => void
}

export function AssuranceCard({ assurance, onEdit, onDelete }: AssuranceCardProps) {
  const days = daysUntilExpiry(assurance.dateFin)
  const isExpired = days < 0
  const isExpiringSoon = days >= 0 && days <= 3

  return (
    <div
      className={`bg-white rounded-2xl p-4 shadow-sm border ${
        isExpired
          ? 'border-red-200'
          : isExpiringSoon
          ? 'border-amber-200'
          : 'border-gray-100'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isExpired
                ? 'bg-red-100'
                : isExpiringSoon
                ? 'bg-amber-100'
                : 'bg-emerald-100'
            }`}
          >
            {isExpired || isExpiringSoon ? (
              <AlertTriangle
                size={18}
                className={isExpired ? 'text-red-500' : 'text-amber-500'}
              />
            ) : (
              <CheckCircle size={18} className="text-emerald-500" />
            )}
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">{assurance.nomVehicule}</p>
            <p className="text-xs text-gray-500">{assurance.immatriculation}</p>
            {assurance.commentaire && (
              <p className="text-xs text-gray-400 italic">{assurance.commentaire}</p>
            )}
          </div>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(assurance)}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={() => onDelete(assurance.id)}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-50 grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-[10px] text-gray-400 uppercase">Début</p>
          <p className="text-xs font-semibold text-gray-700">{formatDate(assurance.dateDebut)}</p>
        </div>
        <div>
          <p className="text-[10px] text-gray-400 uppercase">Fin</p>
          <p
            className={`text-xs font-semibold ${
              isExpired ? 'text-red-600' : isExpiringSoon ? 'text-amber-600' : 'text-gray-700'
            }`}
          >
            {formatDate(assurance.dateFin)}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-gray-400 uppercase">Statut</p>
          <p
            className={`text-xs font-bold ${
              isExpired
                ? 'text-red-600'
                : isExpiringSoon
                ? 'text-amber-600'
                : 'text-emerald-600'
            }`}
          >
            {isExpired ? 'Expiré' : isExpiringSoon ? `J-${days}` : `${days}j restants`}
          </p>
        </div>
      </div>
    </div>
  )
}
