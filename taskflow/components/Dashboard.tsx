'use client'

import { useEffect, useState, useCallback } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'

type Tache = {
  id: string
  titre: string
  statut: 'a_faire' | 'en_cours' | 'termine' | 'en_retard'
  assignee: string | null
  deadline: string | null
}

type Projet = {
  id: string
  nom: string
  statut: 'actif' | 'archive'
  deadline: string | null
  taches: Tache[]
}

type Filter = 'tous' | 'a_faire' | 'en_cours' | 'termine' | 'en_retard'

const STATUT_ICON: Record<string, string> = {
  a_faire: '⬜',
  en_cours: '🔄',
  termine: '✅',
  en_retard: '🔴',
}

const STATUT_LABEL: Record<string, string> = {
  a_faire: 'À faire',
  en_cours: 'En cours',
  termine: 'Terminé',
  en_retard: 'En retard',
}

interface DashboardProps {
  refreshKey?: number
}

export default function Dashboard({ refreshKey }: DashboardProps) {
  const [projets, setProjets] = useState<Projet[]>([])
  const [filter, setFilter] = useState<Filter>('tous')
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const supabase = createSupabaseBrowserClient()

  const fetchData = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('projets')
      .select(`
        id, nom, statut, deadline,
        taches (id, titre, statut, assignee, deadline)
      `)
      .order('cree_le', { ascending: false })

    if (!error && data) {
      // Calculer en_retard dynamiquement
      const today = new Date().toISOString().split('T')[0]
      const enriched: Projet[] = (data as Projet[]).map(p => ({
        ...p,
        taches: p.taches.map(t => ({
          ...t,
          statut: (t.statut !== 'termine' && t.deadline && t.deadline < today)
            ? 'en_retard'
            : t.statut,
        })),
      }))
      setProjets(enriched)
      // Auto-expand premier projet actif
      const first = enriched.find(p => p.statut === 'actif')
      if (first && !expandedId) setExpandedId(first.id)
    }
    setLoading(false)
  }, [supabase]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fetchData() }, [fetchData, refreshKey])

  const filteredProjets = projets.map(p => ({
    ...p,
    taches: filter === 'tous' ? p.taches : p.taches.filter(t => t.statut === filter),
  })).filter(p => filter === 'tous' || p.taches.length > 0)

  const totalEnRetard = projets.flatMap(p => p.taches).filter(t => t.statut === 'en_retard').length

  return (
    <div className="h-full overflow-y-auto bg-[#111] text-white">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#111]/95 backdrop-blur border-b border-white/10 px-5 py-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-white/80 tracking-widest uppercase font-mono">Mes projets</h2>
          {totalEnRetard > 0 && (
            <span className="text-xs font-mono bg-red-900/50 text-red-300 border border-red-500/30 px-2 py-0.5 rounded-full">
              {totalEnRetard} en retard
            </span>
          )}
        </div>
        {/* Filtres */}
        <div className="flex gap-2 flex-wrap">
          {(['tous', 'a_faire', 'en_cours', 'termine', 'en_retard'] as Filter[]).map(f => (
            <button
              key={f}
              id={`filter-${f}`}
              onClick={() => setFilter(f)}
              className={`text-[10px] font-mono uppercase tracking-wider px-3 py-1 rounded-full border transition-all ${
                filter === f
                  ? 'bg-white text-black border-white'
                  : 'bg-transparent text-white/40 border-white/15 hover:border-white/30 hover:text-white/70'
              }`}
            >
              {f === 'tous' ? 'Tous' : STATUT_LABEL[f]}
            </button>
          ))}
        </div>
      </div>

      {/* Contenu */}
      <div className="p-4 space-y-3">
        {loading ? (
          <div className="py-20 text-center text-white/30 text-sm font-mono">Chargement...</div>
        ) : filteredProjets.length === 0 ? (
          <div className="py-20 text-center">
            <div className="text-white/20 text-4xl mb-3">📋</div>
            <p className="text-white/30 text-sm">Aucun projet. Créez-en un via le chat.</p>
          </div>
        ) : (
          filteredProjets.map(projet => (
            <div
              key={projet.id}
              className="bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-white/20 transition-colors"
            >
              {/* Projet header */}
              <button
                id={`project-${projet.id}`}
                onClick={() => setExpandedId(expandedId === projet.id ? null : projet.id)}
                className="w-full flex items-center justify-between px-4 py-3 text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-white">{projet.nom}</span>
                  {projet.deadline && (
                    <span className="text-[10px] font-mono text-white/40">deadline {projet.deadline}</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                    projet.statut === 'actif'
                      ? 'bg-emerald-900/30 text-emerald-300 border-emerald-500/30'
                      : 'bg-white/5 text-white/30 border-white/10'
                  }`}>
                    {projet.statut}
                  </span>
                  <span className="text-white/30 text-xs">{expandedId === projet.id ? '▲' : '▼'}</span>
                </div>
              </button>

              {/* Tâches */}
              {expandedId === projet.id && (
                <div className="border-t border-white/10">
                  {projet.taches.length === 0 ? (
                    <p className="px-4 py-3 text-xs text-white/30 italic">Aucune tâche dans ce projet.</p>
                  ) : (
                    projet.taches.map(tache => (
                      <div
                        key={tache.id}
                        className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-sm flex-shrink-0">{STATUT_ICON[tache.statut]}</span>
                          <span className={`text-sm truncate ${tache.statut === 'termine' ? 'line-through text-white/30' : 'text-white/80'}`}>
                            {tache.titre}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                          {tache.assignee && (
                            <span className="text-[10px] text-white/40 font-mono">{tache.assignee}</span>
                          )}
                          {tache.deadline && (
                            <span className={`text-[10px] font-mono ${
                              tache.statut === 'en_retard' ? 'text-red-400' : 'text-white/30'
                            }`}>
                              {tache.deadline}
                            </span>
                          )}
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${
                            tache.statut === 'en_retard' ? 'bg-red-900/30 text-red-400 border-red-500/30' :
                            tache.statut === 'termine' ? 'bg-emerald-900/20 text-emerald-500 border-emerald-500/20' :
                            tache.statut === 'en_cours' ? 'bg-blue-900/20 text-blue-400 border-blue-500/20' :
                            'bg-white/5 text-white/30 border-white/10'
                          }`}>
                            {STATUT_LABEL[tache.statut]}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
      <p className="text-center text-[10px] text-white/15 font-mono pb-4">Vue en lecture seule · Modifiez via le chat →</p>
    </div>
  )
}
