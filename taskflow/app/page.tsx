import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export default async function Home() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center px-6">
      {/* Logo / Title */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-mono text-white/40 tracking-widest uppercase">IA-first</span>
        </div>
        <h1 className="text-5xl font-bold text-white tracking-tight mb-4">TaskFlow</h1>
        <p className="text-white/40 text-lg max-w-md">
          Gérez vos projets et tâches d&apos;équipe par conversation naturelle.
          Pas de formulaire — juste du langage.
        </p>
      </div>

      {/* CTA */}
      <div className="flex flex-col sm:flex-row gap-4 mb-16">
        <Link
          href="/signup"
          className="px-8 py-3 bg-white text-black font-semibold rounded-xl hover:bg-white/90 transition-all active:scale-95 text-center"
        >
          Créer un compte
        </Link>
        <Link
          href="/login"
          className="px-8 py-3 bg-white/10 text-white font-semibold rounded-xl border border-white/15 hover:bg-white/15 transition-all active:scale-95 text-center"
        >
          Se connecter
        </Link>
      </div>

      {/* Feature hints */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl w-full text-center">
        {[
          { icon: '💬', label: 'Chat naturel', desc: 'Créez, modifiez, listez par conversation' },
          { icon: '⚡', label: 'IA intégrée', desc: 'Interprétation Ollama Cloud côté serveur' },
          { icon: '🔄', label: 'Temps réel', desc: 'Dashboard mis à jour instantanément' },
        ].map(f => (
          <div key={f.label} className="bg-white/5 border border-white/10 rounded-xl px-4 py-5">
            <div className="text-2xl mb-2">{f.icon}</div>
            <div className="text-white text-sm font-semibold mb-1">{f.label}</div>
            <div className="text-white/40 text-xs">{f.desc}</div>
          </div>
        ))}
      </div>

      <p className="mt-12 text-white/15 text-xs font-mono">TaskFlow · Bachelor 2 · Ynov</p>
    </div>
  )
}
