'use client'

import { useState, useMemo } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useChauffeurs } from '@/hooks/useChauffeurs'
import { useVersementsRange } from '@/hooks/useVersements'
import { useFrais } from '@/hooks/useFrais'
import { StatutBadge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { formatMontant, formatMontantCourt, getPeriodRange, getJoursAttendus, formatDate } from '@/lib/utils'
import type { PeriodKey } from '@/types'

const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: 'mois', label: 'Ce mois' },
  { key: '7jours', label: '7 jours' },
  { key: 'trimestre', label: 'Trimestre' },
]

type TabKey = 'global' | 'chauffeur'

export default function StatistiquesPage() {
  const [period, setPeriod] = useState<PeriodKey>('mois')
  const [tab, setTab] = useState<TabKey>('global')
  const [selectedChauffeurId, setSelectedChauffeurId] = useState<string>('')

  const { dateDebut, dateFin, label: periodLabel } = getPeriodRange(period)

  const { chauffeurs, loading: loadingC } = useChauffeurs()
  const { versements, loading: loadingV, totalVerse, totalAttendu } = useVersementsRange(dateDebut, dateFin)
  const { frais, loading: loadingF, total: totalFrais } = useFrais(dateDebut, dateFin)

  const chauffeursActifs = useMemo(() => chauffeurs.filter((c) => c.statut === 'actif'), [chauffeurs])

  const benefice = totalVerse - totalFrais
  const tauxGlobal = totalAttendu > 0 ? Math.round((totalVerse / totalAttendu) * 100) : 0

  // Stats par chauffeur
  const statsChauffeurs = useMemo(() => {
    return chauffeursActifs.map((c) => {
      const vChauf = versements.filter((v) => v.chauffeurId === c.id)
      const totalVerseChauffeur = vChauf.reduce((s, v) => s + v.montantVerse, 0)
      const totalAttenduChauffeur = vChauf.reduce((s, v) => s + v.montantAttendu, 0)
      const joursTravailes = vChauf.filter((v) => v.statut === 'paye' || v.statut === 'partiel').length
      const joursAttendus = getJoursAttendus(c.jourRepos, dateDebut, dateFin)
      const taux = totalAttenduChauffeur > 0
        ? Math.round((totalVerseChauffeur / totalAttenduChauffeur) * 100)
        : 0
      return { chauffeur: c, vChauf, totalVerseChauffeur, totalAttenduChauffeur, joursTravailes, joursAttendus, taux }
    })
  }, [chauffeursActifs, versements, dateDebut, dateFin])

  const selectedStats = statsChauffeurs.find((s) => s.chauffeur.id === selectedChauffeurId) || statsChauffeurs[0]

  const loading = loadingC || loadingV || loadingF

  return (
    <AppLayout title="Statistiques">
      <div className="space-y-0">
        {/* Period + Tab selectors */}
        <div className="bg-indigo-700 px-4 pb-4 space-y-3">
          <div className="flex gap-2">
            {PERIODS.map((p) => (
              <button
                key={p.key}
                onClick={() => setPeriod(p.key)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  period === p.key ? 'bg-white text-indigo-700' : 'text-white/70 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {(['global', 'chauffeur'] as TabKey[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  tab === t ? 'bg-white/20 text-white' : 'text-white/60'
                }`}
              >
                {t === 'global' ? '🌍 Vue globale' : '👤 Par chauffeur'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : tab === 'global' ? (
          /* ====== VUE GLOBALE ====== */
          <div className="p-4 space-y-4">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{periodLabel}</p>

            {/* KPIs principaux */}
            <div className="grid grid-cols-2 gap-3">
              <div className={`rounded-2xl p-4 ${benefice >= 0 ? 'bg-emerald-50 border border-emerald-100' : 'bg-red-50 border border-red-100'}`}>
                <p className="text-xs font-medium text-gray-500 mb-1">Bénéfice</p>
                <p className={`text-xl font-extrabold ${benefice >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                  {benefice >= 0 ? '+' : ''}{formatMontantCourt(benefice)}
                </p>
              </div>
              <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4">
                <p className="text-xs font-medium text-gray-500 mb-1">Taux global</p>
                <p className={`text-xl font-extrabold ${tauxGlobal >= 80 ? 'text-emerald-700' : tauxGlobal >= 50 ? 'text-amber-700' : 'text-red-700'}`}>
                  {tauxGlobal}%
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50">
              {[
                { label: '💰 Total versements reçus', value: formatMontant(totalVerse), sub: `sur ${formatMontant(totalAttendu)} attendus` },
                { label: '💸 Total frais', value: formatMontant(totalFrais), sub: `${frais.length} opération(s)` },
                { label: '👥 Chauffeurs actifs', value: `${chauffeursActifs.length}`, sub: `sur ${chauffeurs.length} total` },
              ].map((item) => (
                <div key={item.label} className="px-4 py-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-700">{item.label}</p>
                    {item.sub && <p className="text-xs text-gray-400 mt-0.5">{item.sub}</p>}
                  </div>
                  <p className="text-sm font-bold text-gray-900">{item.value}</p>
                </div>
              ))}
            </div>

            {/* Classement chauffeurs */}
            <section>
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Classement chauffeurs</h3>
              <div className="space-y-2">
                {[...statsChauffeurs]
                  .sort((a, b) => b.taux - a.taux)
                  .map(({ chauffeur, totalVerseChauffeur, joursTravailes, joursAttendus, taux }, idx) => (
                    <div key={chauffeur.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white ${idx === 0 ? 'bg-amber-400' : idx === 1 ? 'bg-gray-400' : idx === 2 ? 'bg-orange-400' : 'bg-gray-200 text-gray-600'}`}>
                        {idx + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{chauffeur.nom}</p>
                        <p className="text-xs text-gray-400">{joursTravailes}/{joursAttendus} jours</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-gray-900">{formatMontantCourt(totalVerseChauffeur)}</p>
                        <p className={`text-xs font-bold ${taux >= 80 ? 'text-emerald-600' : taux >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                          {taux}%
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          </div>
        ) : (
          /* ====== PAR CHAUFFEUR ====== */
          <div className="p-4 space-y-4">
            {/* Sélecteur chauffeur */}
            <select
              value={selectedChauffeurId}
              onChange={(e) => setSelectedChauffeurId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {statsChauffeurs.map(({ chauffeur }) => (
                <option key={chauffeur.id} value={chauffeur.id}>{chauffeur.nom}</option>
              ))}
            </select>

            {selectedStats && (
              <>
                {/* KPIs chauffeur */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4">
                    <p className="text-xs text-gray-500 mb-1">Total versé</p>
                    <p className="text-lg font-extrabold text-indigo-700">
                      {formatMontantCourt(selectedStats.totalVerseChauffeur)}
                    </p>
                    <p className="text-xs text-gray-400">sur {formatMontantCourt(selectedStats.totalAttenduChauffeur)}</p>
                  </div>
                  <div className={`rounded-2xl p-4 border ${selectedStats.taux >= 80 ? 'bg-emerald-50 border-emerald-100' : selectedStats.taux >= 50 ? 'bg-amber-50 border-amber-100' : 'bg-red-50 border-red-100'}`}>
                    <p className="text-xs text-gray-500 mb-1">Performance</p>
                    <p className={`text-lg font-extrabold ${selectedStats.taux >= 80 ? 'text-emerald-700' : selectedStats.taux >= 50 ? 'text-amber-700' : 'text-red-700'}`}>
                      {selectedStats.taux}%
                    </p>
                    <p className="text-xs text-gray-400">{selectedStats.joursTravailes}/{selectedStats.joursAttendus} jours</p>
                  </div>
                </div>

                {/* Barre de progression */}
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <div className="flex justify-between text-xs text-gray-500 mb-2">
                    <span>Jours travaillés</span>
                    <span className="font-bold">{selectedStats.joursTravailes} / {selectedStats.joursAttendus}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full ${selectedStats.taux >= 80 ? 'bg-emerald-500' : selectedStats.taux >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                      style={{ width: `${Math.min(selectedStats.taux, 100)}%` }}
                    />
                  </div>
                </div>

                {/* Historique versements */}
                <section>
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                    Historique des versements
                  </h3>
                  {selectedStats.vChauf.length === 0 ? (
                    <p className="text-center text-gray-400 text-sm py-6">Aucun versement sur cette période</p>
                  ) : (
                    <div className="space-y-2">
                      {[...selectedStats.vChauf]
                        .sort((a, b) => b.date.localeCompare(a.date))
                        .map((v) => (
                          <div key={v.id} className="bg-white rounded-xl px-4 py-3 shadow-sm border border-gray-100 flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-gray-800">{formatDate(v.date)}</p>
                              {v.commentaire && (
                                <p className="text-xs text-gray-400 italic">{v.commentaire}</p>
                              )}
                            </div>
                            <div className="flex items-center gap-3">
                              <StatutBadge statut={v.statut} />
                              <p className="text-sm font-bold text-gray-900">
                                {formatMontant(v.montantVerse)}
                              </p>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
