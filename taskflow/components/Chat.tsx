'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import type { Action } from '@/lib/ai/schema'

type Message = {
  id: string
  role: 'user' | 'bot'
  text: string
  pending?: boolean
}

type ChatResponse = {
  text: string
  needsConfirmation?: {
    message: string
    action: Action
  }
}

interface ChatProps {
  onDataChange?: () => void
}

export default function Chat({ onDataChange }: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'bot',
      text: 'Bonjour ! Je suis TaskFlow, votre assistant de gestion de tâches. Que souhaitez-vous faire ?\n\n**Exemples :**\n• « Crée un projet WebApp deadline 30 juin »\n• « Ajoute une tâche Login pour Alice dans WebApp »\n• « Qu\'est-ce qui est en retard ? »\n• « Décompose la tâche "Créer l\'API" en sous-tâches »',
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [pendingConfirmation, setPendingConfirmation] = useState<ChatResponse['needsConfirmation'] | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendToApi = useCallback(async (message?: string, confirmAction?: Action) => {
    setIsLoading(true)
    setPendingConfirmation(null)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, confirmAction }),
      })
      const data: ChatResponse = await res.json()
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'bot', text: data.text }])
      if (data.needsConfirmation) {
        setPendingConfirmation(data.needsConfirmation)
      } else {
        onDataChange?.()
      }
    } catch {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'bot', text: '❌ Erreur réseau. Réessayez.' }])
    } finally {
      setIsLoading(false)
    }
  }, [onDataChange])

  const handleSend = useCallback(async () => {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return
    setInput('')
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', text: trimmed }])
    await sendToApi(trimmed)
  }, [input, isLoading, sendToApi])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleConfirm = async () => {
    if (!pendingConfirmation) return
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', text: '✅ Oui, je confirme.' }])
    await sendToApi(undefined, pendingConfirmation.action)
  }

  const handleCancel = () => {
    setPendingConfirmation(null)
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'bot', text: '↩️ Action annulée.' }])
  }

  return (
    <div className="flex flex-col h-full bg-[#0f0f0f]">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-sm font-semibold text-white/80 tracking-wide font-mono">TaskFlow · Assistant</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-white text-black rounded-br-sm font-medium'
                  : 'bg-white/10 text-white/90 rounded-bl-sm border border-white/10'
              }`}
              dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.text) }}
            />
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/10 border border-white/10 px-4 py-3 rounded-2xl rounded-bl-sm">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        {/* Confirmation */}
        {pendingConfirmation && (
          <div className="flex justify-start">
            <div className="bg-red-950/40 border border-red-500/30 rounded-2xl rounded-bl-sm px-4 py-3 max-w-[80%]">
              <p className="text-red-300 text-sm mb-3">{pendingConfirmation.message}</p>
              <div className="flex gap-2">
                <button
                  id="btn-confirm"
                  onClick={handleConfirm}
                  className="px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  Confirmer
                </button>
                <button
                  id="btn-cancel"
                  onClick={handleCancel}
                  className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white/80 text-xs font-semibold rounded-lg transition-colors"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-4 border-t border-white/10">
        <div className="flex gap-3 items-end bg-white/5 border border-white/15 rounded-2xl px-4 py-3 focus-within:border-white/30 transition-colors">
          <textarea
            ref={inputRef}
            id="chat-input"
            rows={1}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Écrivez votre demande... (Entrée pour envoyer)"
            disabled={isLoading}
            className="flex-1 bg-transparent text-white/90 placeholder-white/30 text-sm resize-none outline-none max-h-32 overflow-y-auto"
          />
          <button
            id="btn-send"
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="flex-shrink-0 px-4 py-1.5 bg-white text-black text-xs font-bold rounded-lg disabled:opacity-30 hover:bg-white/90 transition-all active:scale-95"
          >
            Envoyer
          </button>
        </div>
        <p className="text-xs text-white/20 mt-2 text-center font-mono">Shift+Entrée pour nouvelle ligne</p>
      </div>
    </div>
  )
}

/** Rendu minimaliste du markdown (bold + retours à la ligne) */
function renderMarkdown(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br />')
}
