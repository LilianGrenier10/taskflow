'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Chat from '@/components/Chat'
import Dashboard from '@/components/Dashboard'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'

export default function DashboardPage() {
  const [refreshKey, setRefreshKey] = useState(0)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [showDashboard, setShowDashboard] = useState(false) // mobile toggle
  const router = useRouter()
  const supabase = createSupabaseBrowserClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.replace('/login')
      } else {
        setUserEmail(user.email ?? null)
      }
    })
  }, [supabase, router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.replace('/login')
  }

  return (
    <div className="h-screen flex flex-col bg-[#0a0a0a] text-white overflow-hidden">
      {/* Top bar */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-white/10 bg-[#0a0a0a] flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-sm font-bold font-mono tracking-widest text-white">TASKFLOW</span>
        </div>

        {/* Mobile toggle */}
        <div className="flex items-center gap-2 sm:hidden">
          <button
            onClick={() => setShowDashboard(false)}
            className={`text-xs font-mono px-3 py-1 rounded-lg border transition-all ${
              !showDashboard ? 'bg-white text-black border-white' : 'text-white/40 border-white/15'
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => setShowDashboard(true)}
            className={`text-xs font-mono px-3 py-1 rounded-lg border transition-all ${
              showDashboard ? 'bg-white text-black border-white' : 'text-white/40 border-white/15'
            }`}
          >
            Projets
          </button>
        </div>

        <div className="flex items-center gap-4">
          {userEmail && (
            <span className="text-xs text-white/30 font-mono hidden sm:block">{userEmail}</span>
          )}
          <button
            id="btn-logout"
            onClick={handleLogout}
            className="text-xs font-mono text-white/40 hover:text-white/80 border border-white/10 hover:border-white/30 px-3 py-1.5 rounded-lg transition-all"
          >
            Déconnexion
          </button>
        </div>
      </header>

      {/* Main content — two-column layout */}
      <main className="flex flex-1 overflow-hidden">
        {/* Chat panel */}
        <div className={`flex-1 overflow-hidden border-r border-white/10 ${showDashboard ? 'hidden sm:flex sm:flex-col' : 'flex flex-col'}`}>
          <Chat onDataChange={() => setRefreshKey(k => k + 1)} />
        </div>

        {/* Dashboard panel */}
        <div className={`w-full sm:w-80 lg:w-96 flex-shrink-0 overflow-hidden ${showDashboard ? 'flex flex-col' : 'hidden sm:flex sm:flex-col'}`}>
          <Dashboard refreshKey={refreshKey} />
        </div>
      </main>
    </div>
  )
}
