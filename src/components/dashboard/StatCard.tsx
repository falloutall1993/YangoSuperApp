interface StatCardProps {
  title: string
  value: string
  subtitle?: string
  color?: 'indigo' | 'green' | 'amber' | 'red' | 'purple'
  icon: string
}

const colorMap = {
  indigo: 'bg-indigo-50 border-indigo-100',
  green: 'bg-emerald-50 border-emerald-100',
  amber: 'bg-amber-50 border-amber-100',
  red: 'bg-red-50 border-red-100',
  purple: 'bg-purple-50 border-purple-100',
}

const valueColorMap = {
  indigo: 'text-indigo-700',
  green: 'text-emerald-700',
  amber: 'text-amber-700',
  red: 'text-red-700',
  purple: 'text-purple-700',
}

export function StatCard({ title, value, subtitle, color = 'indigo', icon }: StatCardProps) {
  return (
    <div className={`rounded-2xl border p-4 ${colorMap[color]}`}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-medium text-gray-500 leading-tight">{title}</p>
        <span className="text-xl">{icon}</span>
      </div>
      <p className={`text-xl font-bold ${valueColorMap[color]} leading-tight`}>{value}</p>
      {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
    </div>
  )
}
