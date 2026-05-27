import { ActionSchema, type Action } from './schema'

const SYSTEM_PROMPT = `Tu es TaskFlow, un assistant de gestion de tâches d'équipe.
Tu dois interpréter le message de l'utilisateur et renvoyer UNIQUEMENT un objet JSON valide.
Aujourd'hui : ${new Date().toISOString().split('T')[0]}

INTENTIONS DISPONIBLES :
- creer_projet : créer un projet (params: nom, description?, deadline? au format YYYY-MM-DD)
- creer_tache : ajouter une tâche à un projet (params: projet_nom, titre, description?, assignee?, deadline?)
- lister_taches_projet : lister les tâches d'un projet (params: projet_nom)
- lister_en_retard : lister toutes les tâches en retard (params: {})
- changer_statut_tache : changer le statut d'une tâche (params: tache_titre, nouveau_statut: "a_faire"|"en_cours"|"termine")
- modifier_deadline_projet : changer la deadline d'un projet (params: projet_nom, deadline)
- supprimer_projet : supprimer un projet (params: projet_nom, confirme?)
- decomposer_tache : décomposer une tâche en sous-tâches grâce à l'IA (params: tache_titre, projet_nom)

FORMAT DE RÉPONSE STRICT — renvoie UNIQUEMENT ce JSON, sans texte avant ou après :
{"intention": "<nom>", "params": {...}}

Si le message ne correspond à aucune intention connue, renvoie :
{"intention": "inconnu", "params": {"message": "<explication courte>"}}

EXEMPLES :
"crée un projet WebApp deadline 30 juin" → {"intention":"creer_projet","params":{"nom":"WebApp","deadline":"2026-06-30"}}
"ajoute une tâche Login pour Alice dans WebApp" → {"intention":"creer_tache","params":{"projet_nom":"WebApp","titre":"Login","assignee":"Alice"}}
"qu'est-ce qui est en retard ?" → {"intention":"lister_en_retard","params":{}}
"marque Login comme terminé" → {"intention":"changer_statut_tache","params":{"tache_titre":"Login","nouveau_statut":"termine"}}
"décompose la tâche API en sous-tâches" → {"intention":"decomposer_tache","params":{"tache_titre":"API","projet_nom":"WebApp"}}`

/** Détecte si on utilise l'API cloud Ollama (ollama.com) ou un hôte local/OpenAI-compatible */
function isOllamaCloud(baseUrl: string): boolean {
  return baseUrl.includes('ollama.com')
}

/** Extrait le contenu texte quel que soit le format de réponse (Ollama natif ou OpenAI-compatible) */
function extractContent(data: unknown): string {
  const d = data as Record<string, unknown>
  // Format Ollama natif : { message: { content: "..." } }
  if (d?.message && typeof (d.message as Record<string, unknown>)?.content === 'string') {
    return (d.message as Record<string, unknown>).content as string
  }
  // Format OpenAI-compatible : { choices: [{ message: { content: "..." } }] }
  const choices = d?.choices as Array<Record<string, unknown>> | undefined
  return (choices?.[0]?.message as Record<string, unknown>)?.content as string ?? ''
}

export async function callOllama(messages: { role: string; content: string }[], temperature = 0): Promise<string> {
  const baseUrl = (process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434').replace(/\/$/, '')
  const apiKey  = process.env.OLLAMA_API_KEY
  const model   = process.env.OLLAMA_MODEL ?? 'qwen2.5:7b'

  const cloud = isOllamaCloud(baseUrl)

  // L'API cloud Ollama utilise /api/chat ; l'API locale supporte /v1/chat/completions
  const endpoint = cloud ? `${baseUrl}/api/chat` : `${baseUrl}/v1/chat/completions`

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      stream: false,
    }),
  })

  if (!response.ok) {
    const body = await response.text().catch(() => '')
    throw new Error(`Ollama API error: ${response.status} ${response.statusText}${body ? ` — ${body.slice(0, 200)}` : ''}`)
  }

  const data = await response.json()
  return extractContent(data)
}

export async function interpret(userMessage: string): Promise<Action | { intention: 'inconnu'; params: { message: string } }> {
  const raw = await callOllama([
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: userMessage },
  ], 0)

  // Extraire le JSON même si le modèle ajoute du texte autour
  const jsonMatch = raw.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    return { intention: 'inconnu', params: { message: 'Le modèle n\'a pas renvoyé de JSON valide.' } }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(jsonMatch[0])
  } catch {
    return { intention: 'inconnu', params: { message: 'Impossible de parser la réponse du modèle.' } }
  }

  // Cas "inconnu" déclaré par le modèle
  if (typeof parsed === 'object' && parsed !== null && (parsed as Record<string, unknown>).intention === 'inconnu') {
    return parsed as { intention: 'inconnu'; params: { message: string } }
  }

  // Validation Zod
  const result = ActionSchema.safeParse(parsed)
  if (!result.success) {
    console.warn('[interpret] Zod validation failed:', result.error.flatten())
    return { intention: 'inconnu', params: { message: 'Je n\'ai pas compris cette demande. Pouvez-vous reformuler ?' } }
  }

  return result.data
}
