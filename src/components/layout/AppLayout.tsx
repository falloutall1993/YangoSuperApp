'use client'

import { useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { BottomNav } from './BottomNav'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

interface AppLayoutProps {
  children: ReactNode
  title: string
  showBack?: boolean
  headerRight?: ReactNode
  noPadding?: boolean
}

export function AppLayout({ children, title, showBack, headerRight, noPadding }: AppLayoutProps) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login')
    }
  }, [user, loading, router])

  if (loading) return <LoadingSpinner fullScreen />
  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-md mx-auto relative">
      {/* Header */}
      <header className="bg-indigo-600 text-white sticky top-0 z-10 shadow-lg">
        <div className="px-4 pt-12 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {showBack && (
                <button
                  onClick={() => router.back()}
                  className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <ChevronLeft size={22} />
                </button>
              )}
              <h1 className="text-xl font-bold">{title}</h1>
            </div>
            {headerRight && <div>{headerRight}</div>}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className={`flex-1 overflow-y-auto pb-24 ${noPadding ? '' : ''}`}>
        {children}
      </main>

      {/* Bottom Nav */}
      <BottomNav />
    </div>
  )
}
