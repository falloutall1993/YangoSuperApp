'use client'

import { useState } from 'react'
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react'
import { format, addMonths, subMonths, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { AppLayout } from '@/components/layout/AppLayout'
import { FraisCard } from '@/components/frais/FraisCard'
import { FraisForm } from '@/components/frais/FraisForm'
import { Modal } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { useFrais } from '@/hooks/useFrais'
import { formatMontant, currentMonthString } from '@/lib/utils'
import type { Frais, FraisType } from '@/types'

const TYPE_EMOJIS: Record<FraisType, string> = {
  carburant: '⛽',
  reparation: '🔧',
  assurance: '🛡️',
  autre: '📦',
}

export default function FraisPage() {
  const [month, setMonth] = useState(currentMonthString())
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Frais | null>(null)

  const { frais, loading, add, update, remove, total } = useFrais(month)

  const handlePrevMonth = () =>
    setMonth(format(subMonths(parseISO(`${month}-01`), 1), 'yyyy-MM'))
  const handleNextMonth = () =>
    setMonth(format(addMonths(parseISO(`${month}-01`), 1), 'yyyy-MM'))

  const isCurrentMonth = month === currentMonthString()
  const monthLabel = format(parseISO(`${month}-01`), 'MMMM yyyy', { locale: fr })

  const handleAdd = async (data: Omit<Frais, 'id' | 'createdAt'>) => {
    await add(data)
    setShowForm(false)
  }

  const handleEdit = async (data: Omit<Frais, 'id' | 'createdAt'>) => {
    if (editing) {
      await update(editing.id, data)
      setEditing(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Supprimer ce frais ?')) await remove(id)
  }

  // Group by type for summary
  const byType = frais.reduce((acc, f) => {
    acc[f.type] = (acc[f.type] || 0) + f.montant
    return acc
  }, {} as Record<string, number>)

  return (
    <AppLayout
      title="Frais"
      headerRight={
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 bg-white/20 text-white px-3 py-1.5 rounded-xl text-sm font-semibold hover:bg-white/30 transition-colors"
        >
          <Plus size={16} />
          Ajouter
        </button>
      }
    >
      <div className="space-y-0">
        {/* Month Navigator */}
        <div className="bg-indigo-700 px-4 pb-4">
          <div className="flex items-center justify-between">
            <button
              onClick={handlePrevMonth}
              className="p-2 rounded-xl text-white/80 hover:bg-white/10 transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <p className="text-white font-bold capitalize">{monthLabel}</p>
            <button
              onClick={handleNextMonth}
              disabled={isCurrentMonth}
              className="p-2 rounded-xl text-white/80 hover:bg-white/10 transition-colors disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Total Card */}
        <div className="bg-indigo-600 px-4 pb-4">
          <div className="bg-white/10 rounded-2xl p-4">
            <p className="text-indigo-200 text-xs uppercase font-medium mb-1">Total des frais</p>
            <p className="text-white text-2xl font-bold">{formatMontant(total)}</p>
            {Object.keys(byType).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {Object.entries(byType).map(([type, amount]) => (
                  <span key={type} className="bg-white/10 text-white text-xs px-2 py-1 rounded-lg">
                    {TYPE_EMOJIS[type as FraisType]} {formatMontant(amount)}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* List */}
        <div className="p-4 space-y-3">
          {loading ? (
            <LoadingSpinner />
          ) : frais.length === 0 ? (
            <EmptyState
              icon="🧾"
              title="Aucun frais ce mois"
              description="Ajoutez vos premiers frais"
            />
          ) : (
            frais.map((f) => (
              <FraisCard
                key={f.id}
                frais={f}
                onEdit={(f) => setEditing(f)}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      </div>

      {/* FAB */}
      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-24 right-4 w-14 h-14 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200 flex items-center justify-center hover:bg-indigo-700 active:scale-95 transition-all z-10"
      >
        <Plus size={24} />
      </button>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Nouveau frais">
        <FraisForm onSubmit={handleAdd} onCancel={() => setShowForm(false)} />
      </Modal>

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title="Modifier le frais">
        <FraisForm
          initial={editing}
          onSubmit={handleEdit}
          onCancel={() => setEditing(null)}
        />
      </Modal>
    </AppLayout>
  )
}
