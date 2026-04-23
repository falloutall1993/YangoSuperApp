import { Phone, Car, Edit2, Trash2, Moon } from 'lucide-react'
import type { Chauffeur } from '@/types'
import { JOURS, formatMontant } from '@/lib/utils'

interface ChauffeurCardProps {
  chauffeur: Chauffeur
  vehiculeLabel?: string
  onEdit: (c: Chauffeur) => void
  onDelete: (id: string) => void
}

export function ChauffeurCard({ chauffeur, vehiculeLabel, onEdit, onDelete }: ChauffeurCardProps) {
  const isActif = chauffeur.statut === 'actif'

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white font-bold text-sm shrink-0 ${isActif ? 'bg-indigo-500' : 'bg-gray-300'}`}>
            {chauffeur.nom.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-900 text-sm">{chauffeur.nom}</h3>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${isActif ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                {isActif ? 'Actif' : 'Inactif'}
              </span>
            </div>
            {chauffeur.telephone && (
              <span className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                <Phone size={11} /> {chauffeur.telephone}
              </span>
            )}
            {vehiculeLabel && (
              <span className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                <Car size={11} /> {vehiculeLabel}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => onEdit(chauffeur)} className="p-2 rounded-xl text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
            <Edit2 size={16} />
          </button>
          <button onClick={() => onDelete(chauffeur.id)} className="p-2 rounded-xl text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-50 grid grid-cols-2 gap-2">
        <div className="text-center">
          <p className="text-[10px] text-gray-400 uppercase font-medium">Versement/j</p>
          <p className="text-sm font-bold text-gray-800">{formatMontant(chauffeur.montantJournalier)}</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-gray-400 uppercase font-medium">Repos</p>
          <p className="text-sm font-bold text-gray-800 flex items-center justify-center gap-1">
            <Moon size={12} className="text-indigo-400" />
            {JOURS[chauffeur.jourRepos]}
          </p>
        </div>
      </div>
    </div>
  )
}
