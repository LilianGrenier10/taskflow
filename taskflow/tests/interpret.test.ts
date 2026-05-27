/**
 * Tests unitaires — interpret.ts
 * Un test par intention (8 intentions + cas "inconnu")
 *
 * On mock global.fetch pour éviter un vrai appel Ollama Cloud.
 * Chaque test vérifie que la fonction `interpret` renvoie
 * le bon type d'intention à partir d'une réponse JSON mockée.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { interpret } from '../lib/ai/interpret'

/** Helper : simule une réponse Ollama Cloud avec le JSON fourni */
function mockOllamaResponse(json: object) {
  const content = JSON.stringify(json)
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      choices: [{ message: { content } }],
    }),
  }))
}

beforeEach(() => {
  vi.unstubAllGlobals()
  process.env.OLLAMA_BASE_URL = 'https://api.ollama.com'
  process.env.OLLAMA_MODEL    = 'qwen2.5:7b'
})

// ─────────────────────────────────────────────────────────────────────────────
// 1. creer_projet
// ─────────────────────────────────────────────────────────────────────────────
describe('creer_projet', () => {
  it('renvoie intention creer_projet avec nom et deadline', async () => {
    mockOllamaResponse({
      intention: 'creer_projet',
      params: { nom: 'WebApp', deadline: '2026-06-30' },
    })
    const result = await interpret('Crée un projet WebApp deadline 30 juin')
    expect(result.intention).toBe('creer_projet')
    if (result.intention === 'creer_projet') {
      expect(result.params.nom).toBe('WebApp')
      expect(result.params.deadline).toBe('2026-06-30')
    }
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// 2. creer_tache
// ─────────────────────────────────────────────────────────────────────────────
describe('creer_tache', () => {
  it('renvoie intention creer_tache avec projet, titre et assignee', async () => {
    mockOllamaResponse({
      intention: 'creer_tache',
      params: { projet_nom: 'WebApp', titre: 'Login', assignee: 'Alice' },
    })
    const result = await interpret('Ajoute une tâche Login pour Alice dans WebApp')
    expect(result.intention).toBe('creer_tache')
    if (result.intention === 'creer_tache') {
      expect(result.params.projet_nom).toBe('WebApp')
      expect(result.params.titre).toBe('Login')
      expect(result.params.assignee).toBe('Alice')
    }
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// 3. lister_taches_projet
// ─────────────────────────────────────────────────────────────────────────────
describe('lister_taches_projet', () => {
  it('renvoie intention lister_taches_projet avec projet_nom', async () => {
    mockOllamaResponse({
      intention: 'lister_taches_projet',
      params: { projet_nom: 'WebApp' },
    })
    const result = await interpret('Montre les tâches du projet WebApp')
    expect(result.intention).toBe('lister_taches_projet')
    if (result.intention === 'lister_taches_projet') {
      expect(result.params.projet_nom).toBe('WebApp')
    }
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// 4. lister_en_retard
// ─────────────────────────────────────────────────────────────────────────────
describe('lister_en_retard', () => {
  it('renvoie intention lister_en_retard avec params vides', async () => {
    mockOllamaResponse({
      intention: 'lister_en_retard',
      params: {},
    })
    const result = await interpret("Qu'est-ce qui est en retard ?")
    expect(result.intention).toBe('lister_en_retard')
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// 5. changer_statut_tache
// ─────────────────────────────────────────────────────────────────────────────
describe('changer_statut_tache', () => {
  it('renvoie intention changer_statut_tache avec tache_titre et nouveau_statut', async () => {
    mockOllamaResponse({
      intention: 'changer_statut_tache',
      params: { tache_titre: 'Login', nouveau_statut: 'termine' },
    })
    const result = await interpret('Marque Login comme terminé')
    expect(result.intention).toBe('changer_statut_tache')
    if (result.intention === 'changer_statut_tache') {
      expect(result.params.tache_titre).toBe('Login')
      expect(result.params.nouveau_statut).toBe('termine')
    }
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// 6. modifier_deadline_projet
// ─────────────────────────────────────────────────────────────────────────────
describe('modifier_deadline_projet', () => {
  it('renvoie intention modifier_deadline_projet avec projet_nom et deadline', async () => {
    mockOllamaResponse({
      intention: 'modifier_deadline_projet',
      params: { projet_nom: 'WebApp', deadline: '2026-07-15' },
    })
    const result = await interpret('Repousse la deadline de WebApp au 15 juillet')
    expect(result.intention).toBe('modifier_deadline_projet')
    if (result.intention === 'modifier_deadline_projet') {
      expect(result.params.projet_nom).toBe('WebApp')
      expect(result.params.deadline).toBe('2026-07-15')
    }
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// 7. supprimer_projet
// ─────────────────────────────────────────────────────────────────────────────
describe('supprimer_projet', () => {
  it('renvoie intention supprimer_projet avec projet_nom', async () => {
    mockOllamaResponse({
      intention: 'supprimer_projet',
      params: { projet_nom: 'WebApp' },
    })
    const result = await interpret('Supprime le projet WebApp')
    expect(result.intention).toBe('supprimer_projet')
    if (result.intention === 'supprimer_projet') {
      expect(result.params.projet_nom).toBe('WebApp')
    }
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// 8. decomposer_tache
// ─────────────────────────────────────────────────────────────────────────────
describe('decomposer_tache', () => {
  it('renvoie intention decomposer_tache avec tache_titre et projet_nom', async () => {
    mockOllamaResponse({
      intention: 'decomposer_tache',
      params: { tache_titre: 'Créer l\'API', projet_nom: 'WebApp' },
    })
    const result = await interpret("Décompose la tâche Créer l'API en sous-tâches")
    expect(result.intention).toBe('decomposer_tache')
    if (result.intention === 'decomposer_tache') {
      expect(result.params.tache_titre).toBe("Créer l'API")
      expect(result.params.projet_nom).toBe('WebApp')
    }
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// 9. intention inconnue
// ─────────────────────────────────────────────────────────────────────────────
describe('intention inconnue', () => {
  it('renvoie inconnu si le modèle ne reconnaît pas la demande', async () => {
    mockOllamaResponse({
      intention: 'inconnu',
      params: { message: 'Je ne sais pas faire ça.' },
    })
    const result = await interpret('Commande-moi une pizza')
    expect(result.intention).toBe('inconnu')
  })

  it('renvoie inconnu si la réponse du modèle est du JSON invalide', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'Voici votre réponse : pas de JSON ici' } }],
      }),
    }))
    const result = await interpret('Texte sans JSON')
    expect(result.intention).toBe('inconnu')
  })
})
