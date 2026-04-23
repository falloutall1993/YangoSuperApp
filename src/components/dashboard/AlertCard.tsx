import { AlertTriangle, XCircle, Info } from 'lucide-react'

interface AlertCardProps {
  type: 'warning' | 'error' | 'info'
  title: string
  message: string
}

const config = {
  warning: {
    bg: 'bg-amber-50 border-amber-200',
    icon: AlertTriangle,
    iconColor: 'text-amber-500',
    titleColor: 'text-amber-800',
    textColor: 'text-amber-600',
  },
  error: {
    bg: 'bg-red-50 border-red-200',
    icon: XCircle,
    iconColor: 'text-red-500',
    titleColor: 'text-red-800',
    textColor: 'text-red-600',
  },
  info: {
    bg: 'bg-blue-50 border-blue-200',
    icon: Info,
    iconColor: 'text-blue-500',
    titleColor: 'text-blue-800',
    textColor: 'text-blue-600',
  },
}

export function AlertCard({ type, title, message }: AlertCardProps) {
  const { bg, icon: Icon, iconColor, titleColor, textColor } = config[type]

  return (
    <div className={`flex items-start gap-3 rounded-xl border p-3.5 ${bg}`}>
      <Icon size={18} className={`${iconColor} mt-0.5 shrink-0`} />
      <div className="min-w-0">
        <p className={`text-sm font-semibold ${titleColor}`}>{title}</p>
        <p className={`text-xs mt-0.5 ${textColor}`}>{message}</p>
      </div>
    </div>
  )
}
