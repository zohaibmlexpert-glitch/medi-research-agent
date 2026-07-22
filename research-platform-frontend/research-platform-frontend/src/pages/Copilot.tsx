import { useState, useRef, useEffect } from 'react'
import { AppShell } from '@/components/AppShell'
import { CitationChip } from '@/components/CitationChip'
import { ConfidenceGauge } from '@/components/ConfidenceGauge'
import { sendChatMessage } from '@/services/api'
import type { ChatMessage } from '@/types'
import { Send, Sparkles, User } from 'lucide-react'

const INITIAL: ChatMessage[] = [
  { id: 'm-1', role: 'user', content: 'Which studies contradict each other on zanubrutinib cardiovascular safety?' },
  {
    id: 'm-2', role: 'assistant',
    content: 'Two cohort studies disagree on this. Meng & Silva (2023) report significantly lower atrial fibrillation rates for zanubrutinib versus ibrutinib in elderly patients, while Petrov et al. (2024) found no statistically significant difference. The discrepancy may stem from differing age-stratification methods.',
    citations: [{ id: 2, title: 'Long-Term Outcomes of Zanubrutinib vs Ibrutinib', authors: 'Meng, Silva', year: 2023, source: 'Blood Advances' }],
    confidence: 74,
  },
]

const SUGGESTIONS = [
  'Latest findings on BTK resistance?',
  'Which studies contradict each other?',
  'Summarize CLL papers from 2024',
  'Suggest PI3K/BTK combination experiments',
]

export default function Copilot() {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, sending])

  async function send(text: string) {
    if (!text.trim() || sending) return
    setMessages((m) => [...m, { id: `u-${Date.now()}`, role: 'user', content: text }])
    setInput('')
    setSending(true)
    try {
      const reply = await sendChatMessage(text)
      setMessages((m) => [...m, reply])
    } catch (e) {
      setMessages((m) => [...m, {
        id: `err-${Date.now()}`, role: 'assistant',
        content: e instanceof Error ? `Error: ${e.message}` : 'Something went wrong. Please try again.',
      }])
    } finally {
      setSending(false)
    }
  }

  return (
    <AppShell eyebrow="Ask" title="Research Copilot">
      <div className="flex h-[calc(100vh-148px)] flex-col card overflow-hidden">
        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((m) => (
            <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'} animate-fade-in`}>
              {/* Avatar */}
              <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full mt-0.5 ${m.role === 'user' ? 'bg-ink' : 'bg-teal-soft border border-teal/20'}`}>
                {m.role === 'user'
                  ? <User size={13} className="text-white"/>
                  : <Sparkles size={12} className="text-teal"/>
                }
              </div>

              {/* Bubble */}
              <div className={`max-w-[72%] rounded-2xl px-4 py-3 ${
                m.role === 'user'
                  ? 'bg-ink text-white rounded-tr-sm'
                  : 'bg-paper border border-line rounded-tl-sm'
              }`}>
                {m.role === 'assistant' && (
                  <div className="mb-1.5 font-mono text-[9.5px] uppercase tracking-widest text-teal font-medium">
                    Meridian Copilot
                  </div>
                )}
                <p className={`text-sm leading-relaxed ${m.role === 'user' ? 'text-white' : 'text-text'}`}>
                  {m.content}
                  {m.citations?.map((c) => <CitationChip key={c.id} citation={c}/>)}
                </p>
                {m.confidence !== undefined && (
                  <div className="mt-2.5 pt-2 border-t border-white/10">
                    <ConfidenceGauge value={m.confidence}/>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {sending && (
            <div className="flex gap-3 animate-fade-in">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-soft border border-teal/20">
                <Sparkles size={12} className="text-teal"/>
              </div>
              <div className="rounded-2xl rounded-tl-sm bg-paper border border-line px-4 py-3.5">
                <div className="flex items-center gap-1">
                  {[0, 150, 300].map((delay) => (
                    <span key={delay} className="h-1.5 w-1.5 rounded-full bg-text-faint animate-bounce" style={{ animationDelay: `${delay}ms` }}/>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input area */}
        <div className="border-t border-line p-4">
          {/* Suggestion chips */}
          <div className="mb-3 flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} disabled={sending}
                className="btn btn-secondary btn-sm rounded-full text-[10.5px] disabled:opacity-40">
                {s}
              </button>
            ))}
          </div>

          {/* Message input */}
          <form onSubmit={(e) => { e.preventDefault(); send(input) }}
            className="flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 transition-all focus-within:border-teal focus-within:shadow-[0_0_0_3px_rgb(20_122_110_/_0.1)]">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
              placeholder="Ask about findings, contradictions, or suggest experiments…"
              className="flex-1 bg-transparent text-sm text-text outline-none placeholder:text-text-faint disabled:opacity-50"
            />
            <button type="submit" disabled={sending || !input.trim()}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal text-white transition-colors hover:bg-teal-mid disabled:opacity-40"
              aria-label="Send">
              <Send size={13}/>
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  )
}
