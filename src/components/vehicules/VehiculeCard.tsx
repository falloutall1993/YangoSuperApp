import { Edit2, Trash2, Car } from 'lucide-react'
import type { Vehicule } from '@/types'

interface VehiculeCardProps {
  vehicule: Vehicule
  chauffeurNom?: string
  onEdit: (v: Vehicule) => void
  onDelete: (id: string) => void
}

const statutConfig = {
  disponible: { label: 'Disponible', color: 'bg-gray-100 text-gray-600' },
  en_service: { label: 'En service', color: 'bg-emerald-100 text-emerald-700' },
  en_panne: { label: 'En panne', color: 'bg-red-100 text-red-700' },
}

export function VehiculeCard({ vehicule, chauffeurNom, onEdit, onDelete }: VehiculeCardProps) {
  const statut = statutConfig[vehicule.statut]

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
            <Car size={20} className="text-indigo-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-gray-900 text-sm">
                {vehicule.marque} {vehicule.modele}
              </p>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${statut.color}`}>
                {statut.label}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {vehicule.immatriculation}
              {vehicule.annee && ` · ${vehicule.annee}`}
              {chauffeurNom && ` · 👤 ${chauffeurNom}`}
            </p>
          </div>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(vehicule)}
            className="p-2 rounded-xl text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
          >
            <Edit2 size={15} />
          </button>
          <button
            onClick={() => onDelete(vehicule.id)}
            className="p-2 rounded-xl text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}
