import type { SupabaseClient } from '@supabase/supabase-js'
import type { Action } from '../ai/schema'
import { callOllama } from '../ai/interpret'

export type IntentionResult = {
  text: string          // Message à afficher dans le chat
  needsConfirmation?: { // Si vrai, l'UI affiche un bouton de confirmation
    message: string
    action: Action
  }
  data?: unknown        // Données optionnelles à afficher
}

/** Résout le projet_id depuis le nom — recherche insensible à la casse */
async function resolveProjetId(supabase: SupabaseClient, userId: string, nom: string): Promise<string | null> {
  const { data } = await supabase
    .from('projets')
    .select('id')
    .eq('user_id', userId)
    .ilike('nom', nom)
    .limit(1)
    .single()
  return data?.id ?? null
}

async function resolveTacheId(supabase: SupabaseClient, userId: string, titre: string): Promise<string | null> {
  const { data } = await supabase
    .from('taches')
    .select('id')
    .eq('user_id', userId)
    .ilike('titre', titre)
    .limit(1)
    .single()
  return data?.id ?? null
}

export async function dispatchIntention(
  supabase: SupabaseClient,
  userId: string,
  action: Action
): Promise<IntentionResult> {
  switch (action.intention) {
    // ── Créer un projet ────────────────────────────────────────────────────
    case 'creer_projet': {
      const { nom, description, deadline } = action.params
      const { error } = await supabase
        .from('projets')
        .insert({ nom, description, deadline, statut: 'actif', user_id: userId })
      if (error) return { text: `❌ Erreur lors de la création du projet : ${error.message}` }
      return {
        text: `✅ Projet **${nom}** créé${deadline ? ` (deadline : ${deadline})` : ''}.`,
      }
    }

    // ── Créer une tâche ────────────────────────────────────────────────────
    case 'creer_tache': {
      const { projet_nom, titre, description, assignee, deadline } = action.params
      const projetId = await resolveProjetId(supabase, userId, projet_nom)
      if (!projetId) return { text: `❌ Projet « ${projet_nom} » introuvable. Vérifiez le nom.` }
      const { error } = await supabase
        .from('taches')
        .insert({ projet_id: projetId, titre, description, assignee, deadline, statut: 'a_faire', user_id: userId })
      if (error) return { text: `❌ Erreur : ${error.message}` }
      return {
        text: `✅ Tâche **${titre}** ajoutée au projet ${projet_nom}${assignee ? `, assignée à ${assignee}` : ''}.`,
      }
    }

    // ── Lister les tâches d'un projet ─────────────────────────────────────
    case 'lister_taches_projet': {
      const { projet_nom } = action.params
      const projetId = await resolveProjetId(supabase, userId, projet_nom)
      if (!projetId) return { text: `❌ Projet « ${projet_nom} » introuvable.` }
      const { data, error } = await supabase
        .from('taches')
        .select('titre, statut, assignee, deadline')
        .eq('projet_id', projetId)
        .order('cree_le', { ascending: false })
      if (error) return { text: `❌ Erreur : ${error.message}` }
      if (!data || data.length === 0) return { text: `📋 Le projet **${projet_nom}** n'a pas encore de tâches.` }
      const lines = data.map(t => {
        const icon = t.statut === 'termine' ? '✅' : t.statut === 'en_retard' ? '🔴' : t.statut === 'en_cours' ? '🔄' : '⬜'
        return `${icon} **${t.titre}**${t.assignee ? ` · ${t.assignee}` : ''}${t.deadline ? ` · deadline ${t.deadline}` : ''}`
      })
      return { text: `📋 **${projet_nom}** (${data.length} tâche${data.length > 1 ? 's' : ''}) :\n${lines.join('\n')}` }
    }

    // ── Lister les tâches en retard ───────────────────────────────────────
    case 'lister_en_retard': {
      const today = new Date().toISOString().split('T')[0]
      const { data, error } = await supabase
        .from('taches')
        .select('titre, assignee, deadline, projets(nom)')
        .eq('user_id', userId)
        .neq('statut', 'termine')
        .lt('deadline', today)
        .order('deadline', { ascending: true })
      if (error) return { text: `❌ Erreur : ${error.message}` }
      if (!data || data.length === 0) return { text: `🎉 Aucune tâche en retard ! Tout est à jour.` }
      const lines = data.map(t => {
        const proj = (t.projets as unknown as { nom: string } | null)?.nom ?? '?'
        return `🔴 **${t.titre}** · ${proj}${t.assignee ? ` · ${t.assignee}` : ''} · deadline ${t.deadline}`
      })
      return { text: `⚠️ **${data.length} tâche${data.length > 1 ? 's' : ''} en retard** :\n${lines.join('\n')}` }
    }

    // ── Changer le statut d'une tâche ─────────────────────────────────────
    case 'changer_statut_tache': {
      const { tache_titre, nouveau_statut } = action.params
      const tacheId = await resolveTacheId(supabase, userId, tache_titre)
      if (!tacheId) return { text: `❌ Tâche « ${tache_titre} » introuvable.` }
      const { error } = await supabase
        .from('taches')
        .update({ statut: nouveau_statut })
        .eq('id', tacheId)
      if (error) return { text: `❌ Erreur : ${error.message}` }
      const labels: Record<string, string> = { a_faire: 'à faire', en_cours: 'en cours', termine: 'terminée' }
      return { text: `✅ Tâche **${tache_titre}** marquée comme **${labels[nouveau_statut] ?? nouveau_statut}**.` }
    }

    // ── Modifier la deadline d'un projet ──────────────────────────────────
    case 'modifier_deadline_projet': {
      const { projet_nom, deadline } = action.params
      const projetId = await resolveProjetId(supabase, userId, projet_nom)
      if (!projetId) return { text: `❌ Projet « ${projet_nom} » introuvable.` }
      const { error } = await supabase
        .from('projets')
        .update({ deadline })
        .eq('id', projetId)
      if (error) return { text: `❌ Erreur : ${error.message}` }
      return { text: `✅ Deadline du projet **${projet_nom}** mise à jour : **${deadline}**.` }
    }

    // ── Supprimer un projet ────────────────────────────────────────────────
    case 'supprimer_projet': {
      const { projet_nom, confirme } = action.params
      const projetId = await resolveProjetId(supabase, userId, projet_nom)
      if (!projetId) return { text: `❌ Projet « ${projet_nom} » introuvable.` }

      // Vérifier s'il y a des tâches actives
      const { count } = await supabase
        .from('taches')
        .select('id', { count: 'exact', head: true })
        .eq('projet_id', projetId)
        .neq('statut', 'termine')

      if ((count ?? 0) > 0 && !confirme) {
        return {
          text: `⚠️ Le projet **${projet_nom}** contient **${count} tâche${(count ?? 0) > 1 ? 's' : ''} active${(count ?? 0) > 1 ? 's' : ''}**. Êtes-vous sûr de vouloir le supprimer ?`,
          needsConfirmation: {
            message: `Confirmer la suppression du projet "${projet_nom}" et de toutes ses tâches`,
            action: { intention: 'supprimer_projet', params: { projet_nom, confirme: true } },
          },
        }
      }

      const { error } = await supabase.from('projets').delete().eq('id', projetId)
      if (error) return { text: `❌ Erreur : ${error.message}` }
      return { text: `🗑️ Projet **${projet_nom}** et toutes ses tâches supprimés.` }
    }

    // ── Décomposer une tâche en sous-tâches (génératif) ──────────────────
    case 'decomposer_tache': {
      const { tache_titre, projet_nom } = action.params
      const projetId = await resolveProjetId(supabase, userId, projet_nom)
      if (!projetId) return { text: `❌ Projet « ${projet_nom} » introuvable.` }

      // Appel LLM pour générer les sous-tâches
      const rawText = await callOllama([
        {
          role: 'system',
          content: `Tu es un expert en gestion de projet. Décompose la tâche donnée en 3 à 5 sous-tâches concrètes et actionnables. Renvoie UNIQUEMENT un tableau JSON de strings, sans texte avant ou après. Ex: ["Sous-tâche 1","Sous-tâche 2"]`,
        },
        { role: 'user', content: `Décompose la tâche : "${tache_titre}" (projet: ${projet_nom})` },
      ], 0.3)
      const jsonMatch = rawText.match(/\[[\s\S]*\]/)
      let sousTaches: string[] = []
      try {
        sousTaches = JSON.parse(jsonMatch?.[0] ?? '[]')
      } catch {
        return { text: `❌ Impossible de générer les sous-tâches. Réessayez.` }
      }

      if (!Array.isArray(sousTaches) || sousTaches.length === 0) {
        return { text: `❌ Le modèle n'a pas généré de sous-tâches valides.` }
      }

      // Insérer les sous-tâches en base
      const inserts = sousTaches.map((titre: string) => ({
        projet_id: projetId,
        titre: `[${tache_titre}] ${titre}`,
        statut: 'a_faire' as const,
        user_id: userId,
      }))

      const { error } = await supabase.from('taches').insert(inserts)
      if (error) return { text: `❌ Erreur lors de l'insertion : ${error.message}` }

      const list = sousTaches.map((t: string, i: number) => `${i + 1}. ${t}`).join('\n')
      return {
        text: `🤖 Tâche **${tache_titre}** décomposée en **${sousTaches.length} sous-tâches** :\n${list}`,
      }
    }
  }
}
