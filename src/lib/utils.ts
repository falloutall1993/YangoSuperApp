import { format, parseISO, differenceInDays, startOfMonth, subDays, addDays, startOfQuarter } from 'date-fns'
import { fr } from 'date-fns/locale'
import type { VersementStatut, Chauffeur, PeriodKey, PeriodRange } from '@/types'

export const JOURS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
export const JOURS_LONG = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

// Supprime les champs undefined avant envoi à Firestore
export function stripUndefined<T extends Record<string, any>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as Partial<T>
}

export function formatMontant(montant: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(montant) + ' FCFA'
}

export function formatMontantCourt(montant: number): string {
  if (Math.abs(montant) >= 1_000_000)
    return (montant / 1_000_000).toFixed(1) + 'M FCFA'
  if (Math.abs(montant) >= 1_000)
    return (montant / 1_000).toFixed(0) + 'k FCFA'
  return montant + ' FCFA'
}

export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'dd MMM yyyy', { locale: fr })
  } catch {
    return dateStr
  }
}

export function formatDateLong(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'EEEE d MMMM yyyy', { locale: fr })
  } catch {
    return dateStr
  }
}

export function todayString(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function yesterdayString(): string {
  return format(subDays(new Date(), 1), 'yyyy-MM-dd')
}

export function currentMonthString(): string {
  return format(new Date(), 'yyyy-MM')
}

export function getPeriodRange(period: PeriodKey): PeriodRange {
  const today = new Date()
  const todayStr = format(today, 'yyyy-MM-dd')

  switch (period) {
    case '7jours':
      return {
        dateDebut: format(subDays(today, 6), 'yyyy-MM-dd'),
        dateFin: todayStr,
        label: '7 derniers jours',
      }
    case 'trimestre':
      return {
        dateDebut: format(startOfQuarter(today), 'yyyy-MM-dd'),
        dateFin: todayStr,
        label: 'Ce trimestre',
      }
    case 'mois':
    default:
      return {
        dateDebut: format(startOfMonth(today), 'yyyy-MM-dd'),
        dateFin: todayStr,
        label: 'Ce mois',
      }
  }
}

export function isRestDay(chauffeur: Chauffeur, dateStr: string): boolean {
  try {
    return parseISO(dateStr).getDay() === chauffeur.jourRepos
  } catch {
    return false
  }
}

// Calcule le nombre de jours attendus (hors repos) sur une période
export function getJoursAttendus(jourRepos: number, dateDebut: string, dateFin: string): number {
  let count = 0
  let current = parseISO(dateDebut)
  const end = parseISO(dateFin)
  while (current <= end) {
    if (current.getDay() !== jourRepos) count++
    current = addDays(current, 1)
  }
  return count
}

export function calculateStatut(montantAttendu: number, montantVerse: number): VersementStatut {
  if (montantVerse <= 0) return 'non_paye'
  if (montantVerse >= montantAttendu) return 'paye'
  return 'partiel'
}

export function getStatutLabel(statut: VersementStatut): string {
  const labels: Record<VersementStatut, string> = {
    paye: 'Payé',
    partiel: 'Partiel',
    non_paye: 'Non payé',
    absence_justifiee: 'Abs. justifiée',
    absence_non_justifiee: 'Abs. non just.',
    repos: 'Repos',
  }
  return labels[statut]
}

export function getStatutColor(statut: VersementStatut): string {
  const colors: Record<VersementStatut, string> = {
    paye: 'bg-emerald-100 text-emerald-700',
    partiel: 'bg-amber-100 text-amber-700',
    non_paye: 'bg-red-100 text-red-700',
    absence_justifiee: 'bg-blue-100 text-blue-700',
    absence_non_justifiee: 'bg-orange-100 text-orange-700',
    repos: 'bg-gray-100 text-gray-500',
  }
  return colors[statut]
}

export function daysUntilExpiry(dateFin: string): number {
  try {
    return differenceInDays(parseISO(dateFin), new Date())
  } catch {
    return 999
  }
}

export function exportToCSV(data: Record<string, any>[], filename: string): void {
  if (data.length === 0) return
  const headers = Object.keys(data[0])
  const csv = [
    headers.join(';'),
    ...data.map((row) =>
      headers.map((h) => {
        const val = row[h]
        if (val === null || val === undefined) return ''
        const str = String(val)
        return str.includes(';') ? `"${str}"` : str
      }).join(';')
    ),
  ].join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}_${todayString()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export function exportToJSON(data: any, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}_${todayString()}.json`
  a.click()
  URL.revokeObjectURL(url)
}
