'use client'

import { useState, useMemo } from 'react'
import { Plus, Search } from 'lucide-react'
import { AppLayout } from '@/components/layout/AppLayout'
import { ChauffeurCard } from '@/components/chauffeurs/ChauffeurCard'
import { ChauffeurForm } from '@/components/chauffeurs/ChauffeurForm'
import { Modal } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { useChauffeurs } from '@/hooks/useChauffeurs'
import { useVehicules } from '@/hooks/useVehicules'
import type { Chauffeur } from '@/types'

export default function ChauffeursPage() {
  const { chauffeurs, loading, add, update, remove } = useChauffeurs()
  const { vehicules } = useVehicules()
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Chauffeur | null>(null)
  const [filterStatut, setFilterStatut] = useState<'tous' | 'actif' | 'inactif'>('tous')

  const filtered = useMemo(() => {
    return chauffeurs.filter((c) => {
      const matchSearch =
        !search ||
        c.nom.toLowerCase().includes(search.toLowerCase()) ||
        c.telephone?.includes(search)
      const matchStatut = filterStatut === 'tous' || c.statut === filterStatut
      return matchSearch && matchStatut
    })
  }, [chauffeurs, search, filterStatut])

  const handleAdd = async (data: Omit<Chauffeur, 'id' | 'createdAt' | 'updatedAt'>) => {
    await add(data)
    setShowForm(false)
  }

  const handleEdit = async (data: Omit<Chauffeur, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editing) { await update(editing.id, data); setEditing(null) }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Supprimer ce chauffeur ?')) await remove(id)
  }

  // Enrichir les chauffeurs avec les infos véhicule
  const chauffeursAvecVehicule = useMemo(() => {
    return filtered.map((c) => ({
      ...c,
      vehicule: vehicules.find((v) => v.id === c.vehiculeId),
    }))
  }, [filtered, vehicules])

  const actifCount = chauffeurs.filter((c) => c.statut === 'actif').length

  return (
    <AppLayout
      title="Chauffeurs"
      headerRight={
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 bg-white/20 text-white px-3 py-1.5 rounded-xl text-sm font-semibold hover:bg-white/30 transition-colors"
        >
          <Plus size={16} /> Ajouter
        </button>
      }
    >
      <div className="p-4 space-y-4">
        <div className="flex gap-2 text-xs">
          <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full font-semibold">
            {actifCount} actifs
          </span>
          <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full font-semibold">
            {chauffeurs.length - actifCount} inactifs
          </span>
        </div>

        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex gap-2">
          {(['tous', 'actif', 'inactif'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatut(s)}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-colors ${
                filterStatut === s
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-500 border border-gray-200'
              }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : chauffeursAvecVehicule.length === 0 ? (
          <EmptyState icon="👤" title="Aucun chauffeur" description="Ajoutez votre premier chauffeur" />
        ) : (
          <div className="space-y-3">
            {chauffeursAvecVehicule.map((c) => (
              <ChauffeurCard
                key={c.id}
                chauffeur={c}
                vehiculeLabel={c.vehicule ? `${c.vehicule.marque} ${c.vehicule.modele} · ${c.vehicule.immatriculation}` : undefined}
                onEdit={(c) => setEditing(c)}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-24 right-4 w-14 h-14 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200 flex items-center justify-center hover:bg-indigo-700 active:scale-95 transition-all z-10"
      >
        <Plus size={24} />
      </button>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Nouveau chauffeur">
        <ChauffeurForm vehicules={vehicules} onSubmit={handleAdd} onCancel={() => setShowForm(false)} />
      </Modal>

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title="Modifier le chauffeur">
        <ChauffeurForm
          initial={editing}
          vehicules={vehicules}
          onSubmit={handleEdit}
          onCancel={() => setEditing(null)}
        />
      </Modal>
    </AppLayout>
  )
}
