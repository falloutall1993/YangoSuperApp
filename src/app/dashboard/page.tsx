'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { TrendingUp, TrendingDown, Plus, Users, BarChart2, ChevronRight, AlertCircle } from 'lucide-react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useChauffeurs } from '@/hooks/useChauffeurs'
import { useVersementsRange } from '@/hooks/useVersements'
import { useFrais, useExpiringAssurances } from '@/hooks/useFrais'
import { formatMontant, formatMontantCourt, getPeriodRange, getJoursAttendus, isRestDay, yesterdayString, daysUntilExpiry, formatDate } from '@/lib/utils'
import type { PeriodKey } from '@/types'

const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: 'mois', label: 'Ce mois' },
  { key: '7jours', label: '7 jours' },
  { key: 'trimestre', label: 'Trimestre' },
]

export default function DashboardPage() {
  const [period, setPeriod] = useState<PeriodKey>('mois')
  const { dateDebut, dateFin } = getPeriodRange(period)
  const yesterday = yesterdayString()

  const { chauffeurs } = useChauffeurs()
  const { versements, totalVerse, totalAttendu } = useVersementsRange(dateDebut, dateFin)
  const { total: totalFrais } = useFrais(dateDebut, dateFin)
  // Versements d'hier pour anomalies J+1
  const { versements: versementsHier } = useVersementsRange(yesterday, yesterday)
  // Assurances expirant dans 3 jours
  const { assurances: assurancesExpirantes } = useExpiringAssurances()

  const chauffeursActifs = useMemo(() => chauffeurs.filter((c) => c.statut === 'actif'), [chauffeurs])

  const benefice = totalVerse - totalFrais
  const beneficePositif = benefice >= 0

  // Anomalies : chauffeurs actifs sans versement "payé" hier (hors repos)
  const anomalies = useMemo(() => {
    return chauffeursActifs.filter((c) => {
      if (isRestDay(c, yesterday)) return false
      const v = versementsHier.find((v) => v.chauffeurId === c.id)
      return !v || v.statut === 'non_paye'
    })
  }, [chauffeursActifs, versementsHier, yesterday])

  // Activité chauffeurs sur la période
  const activiteChauffeurs = useMemo(() => {
    return chauffeursActifs.map((c) => {
      const joursAttendus = getJoursAttendus(c.jourRepos, dateDebut, dateFin)
      const joursTravailes = versements.filter(
        (v) => v.chauffeurId === c.id && (v.statut === 'paye' || v.statut === 'partiel')
      ).length
      return { chauffeur: c, joursTravailes, joursAttendus }
    })
  }, [chauffeursActifs, versements, dateDebut, dateFin])

  const tauxVersement = totalAttendu > 0 ? Math.round((totalVerse / totalAttendu) * 100) : 0

  return (
    <AppLayout title="YangoSup">
      <div className="p-4 space-y-5">
        {/* Period selector */}
        <div className="flex gap-2">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-colors ${
                period === p.key
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-gray-500 border border-gray-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Bénéfice — carte principale */}
        <div
          className={`rounded-2xl p-5 ${
            beneficePositif
              ? 'bg-gradient-to-br from-emerald-500 to-emerald-600'
              : 'bg-gradient-to-br from-red-500 to-red-600'
          }`}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/80 text-xs font-semibold uppercase tracking-wider">Bénéfice</p>
              <p className="text-white text-3xl font-extrabold mt-1 tracking-tight">
                {beneficePositif ? '+' : ''}{formatMontantCourt(benefice)}
              </p>
              <p className="text-white/70 text-xs mt-1">Versements − Frais</p>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${beneficePositif ? 'bg-white/20' : 'bg-white/20'}`}>
              {beneficePositif
                ? <TrendingUp size={22} className="text-white" />
                : <TrendingDown size={22} className="text-white" />}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="bg-white/15 rounded-xl p-3">
              <p className="text-white/70 text-[10px] uppercase font-medium">Versements</p>
              <p className="text-white font-bold text-sm mt-0.5">{formatMontantCourt(totalVerse)}</p>
              <p className="text-white/60 text-[10px]">sur {formatMontantCourt(totalAttendu)} attendus</p>
            </div>
            <div className="bg-white/15 rounded-xl p-3">
              <p className="text-white/70 text-[10px] uppercase font-medium">Frais</p>
              <p className="text-white font-bold text-sm mt-0.5">{formatMontantCourt(totalFrais)}</p>
              <p className="text-white/60 text-[10px]">Total décaissé</p>
            </div>
          </div>
        </div>

        {/* Taux de versement */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold text-gray-800">Taux de versement</p>
            <span className={`text-sm font-bold ${tauxVersement >= 80 ? 'text-emerald-600' : tauxVersement >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
              {tauxVersement}%
            </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2.5">
            <div
              className={`h-2.5 rounded-full transition-all ${tauxVersement >= 80 ? 'bg-emerald-500' : tauxVersement >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
              style={{ width: `${Math.min(tauxVersement, 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-2">
            {formatMontant(totalVerse)} reçus sur {formatMontant(totalAttendu)} attendus
          </p>
        </div>

        {/* Alertes assurances */}
        {assurancesExpirantes.length > 0 && (
          <section>
            <h2 className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-2 flex items-center gap-1">
              🛡️ Assurances — alerte expiration
            </h2>
            <div className="space-y-2">
              {assurancesExpirantes.map((a) => {
                const days = daysUntilExpiry(a.dateFin!)
                return (
                  <div key={a.id} className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-amber-800">
                        {a.vehiculeImmat || 'Véhicule inconnu'}
                        {a.commentaire && ` · ${a.commentaire}`}
                      </p>
                      <p className="text-xs text-amber-500">
                        Expire le {formatDate(a.dateFin!)}
                      </p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-lg ${days === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                      {days === 0 ? "Auj." : `J-${days}`}
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Anomalies J+1 */}
        {anomalies.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <AlertCircle size={16} className="text-red-500" />
                <h2 className="text-sm font-bold text-gray-800">
                  Retards de versement
                </h2>
                <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {anomalies.length}
                </span>
              </div>
              <Link href="/versements" className="text-xs text-indigo-600 font-semibold">
                Saisir →
              </Link>
            </div>
            <div className="space-y-2">
              {anomalies.map((c) => (
                <div key={c.id} className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-red-800">{c.nom}</p>
                    <p className="text-xs text-red-500">Pas de versement hier</p>
                  </div>
                  <span className="text-xs font-bold text-red-600">
                    {formatMontantCourt(c.montantJournalier)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Activité chauffeurs */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-indigo-500" />
              <h2 className="text-sm font-bold text-gray-800">Activité chauffeurs</h2>
            </div>
            <Link href="/statistiques" className="flex items-center text-xs text-indigo-600 font-semibold gap-0.5">
              Détails <ChevronRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {activiteChauffeurs.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-6">Aucun chauffeur actif</p>
            ) : (
              activiteChauffeurs.map(({ chauffeur, joursTravailes, joursAttendus }) => {
                const taux = joursAttendus > 0 ? Math.round((joursTravailes / joursAttendus) * 100) : 0
                return (
                  <div key={chauffeur.id} className="px-4 py-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-sm font-medium text-gray-800">{chauffeur.nom}</p>
                      <span className={`text-xs font-bold ${taux >= 80 ? 'text-emerald-600' : taux >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                        {joursTravailes}/{joursAttendus}j
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${taux >= 80 ? 'bg-emerald-400' : taux >= 50 ? 'bg-amber-400' : 'bg-red-400'}`}
                        style={{ width: `${Math.min(taux, 100)}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </section>

        {/* Accès rapide */}
        <section>
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Accès rapide</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { href: '/versements', emoji: '💳', label: 'Ajouter versement', bg: 'bg-indigo-50' },
              { href: '/chauffeurs', emoji: '👤', label: 'Ajouter chauffeur', bg: 'bg-purple-50' },
              { href: '/statistiques', emoji: '📊', label: 'Voir statistiques', bg: 'bg-emerald-50' },
              { href: '/parametres', emoji: '🧾', label: 'Ajouter frais', bg: 'bg-amber-50' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${item.bg} rounded-2xl p-4 flex flex-col items-center gap-2 active:scale-95 transition-transform`}
              >
                <span className="text-2xl">{item.emoji}</span>
                <span className="text-xs font-semibold text-gray-700 text-center">{item.label}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppLayout>
  )
}
