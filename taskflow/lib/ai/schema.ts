import { z } from 'zod'

// ─── Intentions disponibles ──────────────────────────────────────────────────

const CreerProjetSchema = z.object({
  intention: z.literal('creer_projet'),
  params: z.object({
    nom: z.string().min(1).max(120),
    description: z.string().optional(),
    deadline: z.string().date().optional(),
  }),
})

const CreerTacheSchema = z.object({
  intention: z.literal('creer_tache'),
  params: z.object({
    projet_nom: z.string().min(1), // L'IA envoie le nom, on résout l'id côté serveur
    titre: z.string().min(1).max(200),
    description: z.string().optional(),
    assignee: z.string().optional(),
    deadline: z.string().date().optional(),
  }),
})

const ListerTachesProjetSchema = z.object({
  intention: z.literal('lister_taches_projet'),
  params: z.object({
    projet_nom: z.string().min(1),
  }),
})

const ListerEnRetardSchema = z.object({
  intention: z.literal('lister_en_retard'),
  params: z.object({}),
})

const ChangerStatutTacheSchema = z.object({
  intention: z.literal('changer_statut_tache'),
  params: z.object({
    tache_titre: z.string().min(1),
    nouveau_statut: z.enum(['a_faire', 'en_cours', 'termine']),
  }),
})

const ModifierDeadlineProjetSchema = z.object({
  intention: z.literal('modifier_deadline_projet'),
  params: z.object({
    projet_nom: z.string().min(1),
    deadline: z.string().date(),
  }),
})

const SupprimerProjetSchema = z.object({
  intention: z.literal('supprimer_projet'),
  params: z.object({
    projet_nom: z.string().min(1),
    confirme: z.boolean().optional(), // true si l'utilisateur a confirmé
  }),
})

const DecomposerTacheSchema = z.object({
  intention: z.literal('decomposer_tache'),
  params: z.object({
    tache_titre: z.string().min(1),
    projet_nom: z.string().min(1),
  }),
})

// ─── Union discriminée ───────────────────────────────────────────────────────

export const ActionSchema = z.discriminatedUnion('intention', [
  CreerProjetSchema,
  CreerTacheSchema,
  ListerTachesProjetSchema,
  ListerEnRetardSchema,
  ChangerStatutTacheSchema,
  ModifierDeadlineProjetSchema,
  SupprimerProjetSchema,
  DecomposerTacheSchema,
])

export type Action = z.infer<typeof ActionSchema>
export type Intention = Action['intention']
