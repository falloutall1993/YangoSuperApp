'use client'

import { useState } from 'react'
import { Plus, LogOut, Download, Car, Tag, Receipt, Database } from 'lucide-react'
import { AppLayout } from '@/components/layout/AppLayout'
import { VehiculeCard } from '@/components/vehicules/VehiculeCard'
import { VehiculeForm } from '@/components/vehicules/VehiculeForm'
import { FraisCard } from '@/components/frais/FraisCard'
import { FraisForm } from '@/components/frais/FraisForm'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { useVehicules } from '@/hooks/useVehicules'
import { useTypesFrais, DEFAULT_TYPES_FRAIS } from '@/hooks/useTypesFrais'
import { useFrais } from '@/hooks/useFrais'
import { useChauffeurs } from '@/hooks/useChauffeurs'
import { useVersements } from '@/hooks/useVersements'
import { useAuth } from '@/contexts/AuthContext'
import { exportToCSV, exportToJSON, currentMonthString, getPeriodRange } from '@/lib/utils'
import { seedMockData, clearAllData } from '@/lib/mockData'
import type { Vehicule, TypeFrais, Frais } from '@/types'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'

type SectionKey = 'frais' | 'vehicules' | 'types' | 'export'

const SECTIONS: { key: SectionKey; icon: any; label: string }[] = [
  { key: 'frais', icon: Receipt, label: 'Frais' },
  { key: 'vehicules', icon: Car, label: 'Véhicules' },
  { key: 'types', icon: Tag, label: 'Types de frais' },
  { key: 'export', icon: Download, label: 'Export / Outils' },
]

export default function ParametresPage() {
  const { logout } = useAuth()
  const [activeSection, setActiveSection] = useState<SectionKey>('frais')

  const { vehicules, loading: loadingV, add: addVehicule, update: updateVehicule, remove: removeVehicule } = useVehicules()
  const { typesFrais, loading: loadingT, add: addType, remove: removeType } = useTypesFrais()
  const { dateDebut, dateFin } = getPeriodRange('mois')
  const { frais, loading: loadingF, add: addFrais, update: updateFrais, remove: removeFrais } = useFrais(dateDebut, dateFin)
  const { chauffeurs } = useChauffeurs()
  const { versements } = useVersements()

  const [showVehiculeForm, setShowVehiculeForm] = useState(false)
  const [editingVehicule, setEditingVehicule] = useState<Vehicule | null>(null)
  const [showFraisForm, setShowFraisForm] = useState(false)
  const [editingFrais, setEditingFrais] = useState<Frais | null>(null)
  const [newTypeName, setNewTypeName] = useState('')
  const [newTypeEmoji, setNewTypeEmoji] = useState('📦')
  const [seeding, setSeeding] = useState(false)
  const [seedDone, setSeedDone] = useState(false)
  const [clearing, setClearing] = useState(false)

  // Véhicules CRUD
  const handleAddVehicule = async (data: Omit<Vehicule, 'id' | 'createdAt'>) => {
    await addVehicule(data); setShowVehiculeForm(false)
  }
  const handleEditVehicule = async (data: Omit<Vehicule, 'id' | 'createdAt'>) => {
    if (editingVehicule) { await updateVehicule(editingVehicule.id, data); setEditingVehicule(null) }
  }
  const handleDeleteVehicule = async (id: string) => {
    if (confirm('Supprimer ce véhicule ?')) await removeVehicule(id)
  }

  // Frais CRUD
  const handleAddFrais = async (data: Omit<Frais, 'id' | 'createdAt'>) => {
    await addFrais(data); setShowFraisForm(false)
  }
  const handleEditFrais = async (data: Omit<Frais, 'id' | 'createdAt'>) => {
    if (editingFrais) { await updateFrais(editingFrais.id, data); setEditingFrais(null) }
  }
  const handleDeleteFrais = async (id: string) => {
    if (confirm('Supprimer ce frais ?')) await removeFrais(id)
  }

  // Types de frais
  const handleAddType = async () => {
    if (!newTypeName.trim()) return
    await addType({ nom: newTypeName.trim(), emoji: newTypeEmoji })
    setNewTypeName(''); setNewTypeEmoji('📦')
  }

  // Seed types par défaut
  const handleSeedTypes = async () => {
    for (const t of DEFAULT_TYPES_FRAIS) {
      await addDoc(collection(db, 'typesFrais'), { ...t, createdAt: serverTimestamp() })
    }
  }

  // Seed mock data
  const handleSeedData = async () => {
    if (!confirm('Insérer les données de démonstration ?')) return
    setSeeding(true)
    try { await seedMockData(); setSeedDone(true) }
    catch { alert('Erreur : vérifiez votre connexion Firebase') }
    finally { setSeeding(false) }
  }

  const handleClearData = async () => {
    if (!confirm('⚠️ ATTENTION : Supprimer TOUTES les données (chauffeurs, versements, frais, véhicules) ? Cette action est irréversible.')) return
    if (!confirm('Dernière confirmation — êtes-vous sûr de vouloir tout effacer ?')) return
    setClearing(true)
    try { await clearAllData(); setSeedDone(false); alert('Toutes les données ont été supprimées.') }
    catch { alert('Erreur lors de la suppression') }
    finally { setClearing(false) }
  }

  // Exports
  const handleExport = (type: string) => {
    switch (type) {
      case 'chauffeurs':
        exportToCSV(chauffeurs.map((c) => ({ Nom: c.nom, Tel: c.telephone, Montant: c.montantJournalier, Statut: c.statut })), 'chauffeurs')
        break
      case 'versements':
        exportToCSV(versements.map((v) => ({ Chauffeur: v.chauffeurNom, Date: v.date, Attendu: v.montantAttendu, Verse: v.montantVerse, Statut: v.statut })), 'versements')
        break
      case 'frais':
        exportToCSV(frais.map((f) => ({ Type: f.typeFraisNom, Montant: f.montant, Date: f.date, Vehicule: f.vehiculeImmat || '', Note: f.commentaire || '' })), 'frais')
        break
      case 'all':
        exportToJSON({ chauffeurs, versements, frais, vehicules }, 'yangosup_export')
        break
    }
  }

  return (
    <AppLayout title="Paramètres">
      <div className="space-y-0">
        {/* Section tabs */}
        <div className="bg-white border-b border-gray-100 px-2 sticky top-[72px] z-10">
          <div className="flex overflow-x-auto no-scrollbar">
            {SECTIONS.map((s) => {
              const Icon = s.icon
              return (
                <button
                  key={s.key}
                  onClick={() => setActiveSection(s.key)}
                  className={`flex items-center gap-1.5 px-4 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${
                    activeSection === s.key
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <Icon size={14} /> {s.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* ====== FRAIS ====== */}
          {activeSection === 'frais' && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-gray-800">Frais du mois</h2>
                <button onClick={() => setShowFraisForm(true)} className="flex items-center gap-1 text-indigo-600 text-sm font-semibold">
                  <Plus size={16} /> Ajouter
                </button>
              </div>
              {typesFrais.length === 0 ? (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <p className="text-sm text-amber-700 font-medium mb-2">⚠️ Aucun type de frais</p>
                  <Button size="sm" variant="outline" onClick={handleSeedTypes}>Créer les types par défaut</Button>
                </div>
              ) : loadingF ? (
                <LoadingSpinner size="sm" />
              ) : frais.length === 0 ? (
                <EmptyState icon="🧾" title="Aucun frais ce mois" />
              ) : (
                <div className="space-y-3">
                  {frais.map((f) => (
                    <FraisCard key={f.id} frais={f} onEdit={(f) => setEditingFrais(f)} onDelete={handleDeleteFrais} />
                  ))}
                </div>
              )}
            </>
          )}

          {/* ====== VÉHICULES ====== */}
          {activeSection === 'vehicules' && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-gray-800">Véhicules ({vehicules.length})</h2>
                <button onClick={() => setShowVehiculeForm(true)} className="flex items-center gap-1 text-indigo-600 text-sm font-semibold">
                  <Plus size={16} /> Ajouter
                </button>
              </div>
              {loadingV ? (
                <LoadingSpinner size="sm" />
              ) : vehicules.length === 0 ? (
                <EmptyState icon="🚗" title="Aucun véhicule" description="Ajoutez vos véhicules pour les associer aux chauffeurs" />
              ) : (
                <div className="space-y-3">
                  {vehicules.map((v) => {
                    const chauffeur = chauffeurs.find((c) => c.vehiculeId === v.id)
                    return (
                      <VehiculeCard
                        key={v.id}
                        vehicule={v}
                        chauffeurNom={chauffeur?.nom}
                        onEdit={(v) => setEditingVehicule(v)}
                        onDelete={handleDeleteVehicule}
                      />
                    )
                  })}
                </div>
              )}
            </>
          )}

          {/* ====== TYPES DE FRAIS ====== */}
          {activeSection === 'types' && (
            <>
              <h2 className="font-bold text-gray-800">Types de frais</h2>
              {/* Formulaire inline */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-3">
                <p className="text-sm font-medium text-gray-700">Nouveau type</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTypeEmoji}
                    onChange={(e) => setNewTypeEmoji(e.target.value)}
                    className="w-14 px-2 py-2.5 rounded-xl border border-gray-200 text-center text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="🔧"
                    maxLength={2}
                  />
                  <input
                    type="text"
                    value={newTypeName}
                    onChange={(e) => setNewTypeName(e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Nom du type (ex: Lavage)"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddType()}
                  />
                  <Button size="sm" onClick={handleAddType}>Ajouter</Button>
                </div>
              </div>
              {/* Liste */}
              {loadingT ? (
                <LoadingSpinner size="sm" />
              ) : typesFrais.length === 0 ? (
                <div className="space-y-3">
                  <EmptyState icon="🏷️" title="Aucun type de frais" />
                  <Button variant="outline" fullWidth onClick={handleSeedTypes}>
                    Créer les types par défaut (⛽ 🔧 🛡️ ...)
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {typesFrais.map((t) => (
                    <div key={t.id} className="bg-white rounded-xl px-4 py-3 shadow-sm border border-gray-100 flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-800">{t.emoji} {t.nom}</span>
                      <button
                        onClick={() => removeType(t.id)}
                        className="text-xs text-red-400 hover:text-red-600 font-medium"
                      >
                        Supprimer
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ====== EXPORT & OUTILS ====== */}
          {activeSection === 'export' && (
            <>
              <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-50 flex items-center gap-2">
                  <Download size={16} className="text-indigo-600" />
                  <h2 className="font-bold text-gray-800 text-sm">Exporter les données</h2>
                </div>
                <div className="p-4 space-y-2">
                  {[
                    { label: '👤 Chauffeurs (CSV)', key: 'chauffeurs' },
                    { label: '💳 Versements (CSV)', key: 'versements' },
                    { label: '🧾 Frais (CSV)', key: 'frais' },
                    { label: '📦 Tout exporter (JSON)', key: 'all' },
                  ].map((item) => (
                    <button
                      key={item.key}
                      onClick={() => handleExport(item.key)}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 hover:bg-indigo-50 hover:text-indigo-700 transition-colors text-sm font-medium text-gray-700"
                    >
                      <span>{item.label}</span>
                      <Download size={14} className="text-gray-400" />
                    </button>
                  ))}
                </div>
              </section>

              <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-50 flex items-center gap-2">
                  <Database size={16} className="text-purple-600" />
                  <h2 className="font-bold text-gray-800 text-sm">Données de démonstration</h2>
                </div>
                <div className="p-4">
                  <div className="space-y-3">
                    {seedDone ? (
                      <div className="bg-emerald-50 text-emerald-700 text-sm px-4 py-3 rounded-xl font-medium">
                        ✅ Données insérées avec succès !
                      </div>
                    ) : (
                      <>
                        <p className="text-sm text-gray-500">Insère chauffeurs, véhicules, types de frais et frais de démonstration.</p>
                        <Button variant="outline" loading={seeding} onClick={handleSeedData} fullWidth>
                          {seeding ? 'Insertion...' : '📥 Insérer les données demo'}
                        </Button>
                      </>
                    )}
                    <div className="border-t border-gray-100 pt-3">
                      <p className="text-xs text-red-400 mb-2 font-medium">Zone dangereuse</p>
                      <Button
                        variant="danger"
                        loading={clearing}
                        onClick={handleClearData}
                        fullWidth
                      >
                        {clearing ? 'Suppression...' : '🗑️ Supprimer toutes les données'}
                      </Button>
                    </div>
                  </div>
                </div>
              </section>

              <section className="bg-white rounded-2xl shadow-sm border border-gray-100">
                <div className="p-4">
                  <button
                    onClick={() => logout()}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors font-semibold text-sm"
                  >
                    <LogOut size={18} /> Se déconnecter
                  </button>
                </div>
              </section>

              <p className="text-center text-gray-400 text-xs pb-2">YangoSup v2.0.0 · Gestion de flotte</p>
            </>
          )}
        </div>
      </div>

      {/* Modals Véhicules */}
      <Modal isOpen={showVehiculeForm} onClose={() => setShowVehiculeForm(false)} title="Nouveau véhicule">
        <VehiculeForm onSubmit={handleAddVehicule} onCancel={() => setShowVehiculeForm(false)} />
      </Modal>
      <Modal isOpen={!!editingVehicule} onClose={() => setEditingVehicule(null)} title="Modifier le véhicule">
        <VehiculeForm initial={editingVehicule} onSubmit={handleEditVehicule} onCancel={() => setEditingVehicule(null)} />
      </Modal>

      {/* Modals Frais */}
      <Modal isOpen={showFraisForm} onClose={() => setShowFraisForm(false)} title="Nouveau frais">
        <FraisForm typesFrais={typesFrais} vehicules={vehicules} onSubmit={handleAddFrais} onCancel={() => setShowFraisForm(false)} />
      </Modal>
      <Modal isOpen={!!editingFrais} onClose={() => setEditingFrais(null)} title="Modifier le frais">
        <FraisForm initial={editingFrais} typesFrais={typesFrais} vehicules={vehicules} onSubmit={handleEditFrais} onCancel={() => setEditingFrais(null)} />
      </Modal>

      {/* FAB Frais */}
      {activeSection === 'frais' && (
        <button
          onClick={() => setShowFraisForm(true)}
          className="fixed bottom-24 right-4 w-14 h-14 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200 flex items-center justify-center hover:bg-indigo-700 active:scale-95 transition-all z-10"
        >
          <Plus size={24} />
        </button>
      )}
    </AppLayout>
  )
}
