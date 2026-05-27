import { NextRequest, NextResponse } from 'next/server'
import { interpret } from '@/lib/ai/interpret'
import { dispatchIntention } from '@/lib/actions/intentions'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { ActionSchema } from '@/lib/ai/schema'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { message, confirmAction } = body as { message?: string; confirmAction?: unknown }

    const supabase = await createSupabaseServerClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    let action: ReturnType<typeof ActionSchema.safeParse>['data']

    // Cas : confirmation d'une action destructive
    if (confirmAction) {
      const parsed = ActionSchema.safeParse(confirmAction)
      if (!parsed.success) {
        return NextResponse.json({ text: 'Action de confirmation invalide.' }, { status: 400 })
      }
      action = parsed.data
    } else {
      // Cas normal : interpréter le message
      if (!message || typeof message !== 'string') {
        return NextResponse.json({ error: 'Message manquant' }, { status: 400 })
      }
      const interpreted = await interpret(message)
      if (interpreted.intention === 'inconnu') {
        return NextResponse.json({
          text: `Je ne sais pas faire ça. Voici ce que je peux faire :\n• Créer/supprimer des projets et des tâches\n• Lister les tâches d'un projet ou en retard\n• Changer le statut d'une tâche\n• Décomposer une tâche en sous-tâches`,
        })
      }
      action = interpreted
    }

    if (!action) {
      return NextResponse.json({ text: 'Action invalide.' }, { status: 400 })
    }

    const result = await dispatchIntention(supabase, user.id, action)
    return NextResponse.json(result)
  } catch (err) {
    console.error('[/api/chat] Error:', err)
    return NextResponse.json(
      { text: '❌ Une erreur serveur est survenue. Réessayez.' },
      { status: 500 }
    )
  }
}
