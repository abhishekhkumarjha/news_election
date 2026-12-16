import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUp, Bot, Database, FlaskConical, Info } from 'lucide-react'
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { Page } from '../../components/Page'
import { cx, Panel, SourceTag } from '../../components/ui'
import { answer, type Kb, type Msg, SUGGESTIONS } from '../../lib/assistant'
import { loadDataset } from '../../lib/data'


export default function Assistant() {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const nextId = useRef(1)
  const [kb, setKb] = useState<Kb | null>(null)
  const [kbError, setKbError] = useState(false)

  useEffect(() => {
    Promise.all([loadDataset('seats-2024'), loadDataset('people'), loadDataset('national')]).then(
      ([seats, people, national]) => setKb({ seats, people, national }),
      () => setKbError(true),
    )
  }, [])

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, busy])

  const ask = (q: string) => {
    if (!q.trim() || busy) return
    setMsgs((m) => [...m, { id: nextId.current++, role: 'user', text: q.trim() }])
    setInput('')
    setBusy(true)
    setTimeout(() => {
      setMsgs((m) => [...m, { id: nextId.current++, role: 'assistant', ...answer(q, kb) }])
      setBusy(false)
    }, 650)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    ask(input)
  }

  return (
    <Page title="AI Research Assistant" description="Ask questions in plain language and get answers with their sources. Answers come only from the datasets connected to this workspace." scope={false}>
      <Panel className="col-span-12 xl:col-span-8" bodyClassName="p-0 flex flex-col">
        <div ref={scroller} className="h-[min(62vh,620px)] overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite">
          {msgs.length === 0 ? (
            <div className="mx-auto max-w-lg pt-6">
              <span className="grid size-10 place-items-center rounded-md border border-signal/30 bg-signal/10 text-signal">
                <Bot size={18} aria-hidden />
              </span>
              <p className="mt-4 font-display text-[18px] font-bold">What do you want to know?</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-fg-muted">
                Ask about any constituency, candidate, state or general election since 1951. Every answer shows which dataset it came from.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => ask(s)} className="rounded-sm border hairline px-3 py-1.5 text-left text-[12.5px] text-fg-muted transition-colors hover:border-signal/40 hover:text-fg">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ul className="space-y-5">
              <AnimatePresence initial={false}>
                {msgs.map((m) => (
                  <motion.li key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}
                    className={cx('flex gap-3', m.role === 'user' && 'justify-end')}>
                    {m.role === 'assistant' && (
                      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-sm border border-signal/30 bg-signal/10 text-signal"><Bot size={14} aria-hidden /></span>
                    )}
                    <div className={cx('max-w-[85%] text-[13.5px] leading-relaxed', m.role === 'user' ? 'rounded-md bg-ink-600 px-3.5 py-2' : 'text-fg')}>
                      {m.role === 'assistant' ? <Typed text={m.text} /> : m.text}
                      {m.sources && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {m.sources.map((s) => (s === 'Demo' ? <SourceTag key={s} kind="demo" /> : <SourceTag key={s} kind="real" label={s === 'ECI' ? 'ECI results' : 'Lok Sabha dataset'} />))}
                        </div>
                      )}
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
              {busy && (
                <li className="flex items-center gap-3">
                  <span className="grid size-7 place-items-center rounded-sm border border-signal/30 bg-signal/10 text-signal"><Bot size={14} aria-hidden /></span>
                  <span className="flex gap-1" aria-label="Thinking">
                    {[0, 1, 2].map((i) => (
                      <motion.span key={i} className="size-1.5 rounded-full bg-fg-muted" animate={{ opacity: [0.25, 1, 0.25] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }} />
                    ))}
                  </span>
                </li>
              )}
            </ul>
          )}
        </div>
        <form onSubmit={submit} className="border-t hairline p-3">
          <div className="flex items-end gap-2 rounded-md border hairline bg-ink-900 p-1.5 focus-within:border-signal/50">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  ask(input)
                }
              }}
              rows={1}
              placeholder="Ask about a seat, a candidate, a state or an election…"
              aria-label="Your question"
              className="max-h-32 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-[13.5px] placeholder:text-fg-subtle focus:outline-none"
            />
            <button type="submit" disabled={!input.trim() || busy} aria-label="Send" className="grid size-8.5 place-items-center rounded-sm bg-signal text-ink-900 transition-opacity disabled:opacity-30">
              <ArrowUp size={16} />
            </button>
          </div>
          <p className="mt-1.5 px-1 text-[11px] text-fg-subtle">Enter to send · Shift+Enter for a new line</p>
        </form>
      </Panel>

      <div className="col-span-12 grid content-start gap-3 md:grid-cols-2 lg:gap-4 xl:col-span-4 xl:grid-cols-1">
        <Panel title="Connected sources">
          <ul className="space-y-3 text-[12.5px]">
            <Src icon={<Database size={14} className="text-signal" />} name="Lok Sabha results 1951–2024" meta={kbError ? 'Failed to load: answers limited to built-in totals' : kb ? `${kb.seats.length} seats · ${kb.people.length.toLocaleString('en-IN')} candidate records` : 'Loading…'} />
            <Src icon={<FlaskConical size={14} className="text-fg-muted" />} name="Topic & sentiment tracker" meta="Demonstration dataset" />
            <Src icon={<FlaskConical size={14} className="text-fg-muted" />} name="National survey tracker" meta="Demonstration dataset" />
          </ul>
        </Panel>
        <Panel tone="paper" title="How answers are produced">
          <p className="flex gap-2 text-[12.5px] leading-relaxed text-paper-muted">
            <Info size={14} className="mt-0.5 shrink-0 text-paper-ink" aria-hidden />
            This preview runs offline: questions are matched to the connected datasets and answered with exact figures. No language model is called and nothing leaves the browser. Connecting a model adds free-form analysis while keeping the source tags.
          </p>
        </Panel>
      </div>
    </Page>
  )
}

function Src({ icon, name, meta }: { icon: ReactNode; name: string; meta: string }) {
  return (
    <li className="flex gap-2.5">
      <span className="mt-0.5">{icon}</span>
      <span>
        <span className="block text-fg">{name}</span>
        <span className="block text-[11.5px] text-fg-subtle">{meta}</span>
      </span>
    </li>
  )
}

function Typed({ text }: { text: string }) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce ? text.length : 0)
  useEffect(() => {
    if (reduce) return
    let i = 0
    const t = setInterval(() => {
      i += 4
      setN(Math.min(text.length, i))
      if (i >= text.length) clearInterval(t)
    }, 12)
    return () => clearInterval(t)
  }, [text, reduce])
  return <span className="whitespace-pre-line">{text.slice(0, n)}</span>
}
