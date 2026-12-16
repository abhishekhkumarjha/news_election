import { motion } from 'framer-motion'
import { Area, Bar, BarChart, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Page } from '../../components/Page'
import { ChartSkeleton, Counter, LegendItem, Panel, useSimulatedLoad } from '../../components/ui'
import { ISSUE_PRIORITY, SAMPLE_DISTRIBUTION, SURVEY_WAVES } from '../../data/demo'
import { useFilters } from '../../lib/filters'
import { ALLIANCE_COLOR, C } from '../../lib/theme'

const intention = SURVEY_WAVES.map((w) => ({
  wave: `${w.wave} · ${w.fieldwork}`,
  NDA: w.NDA,
  INDIA: w.INDIA,
  Other: w.Other,
  ndaBand: [w.NDA - w.moe * 1.96, w.NDA + w.moe * 1.96],
  indiaBand: [w.INDIA - w.moe * 1.96, w.INDIA + w.moe * 1.96],
  n: w.n,
  moe: w.moe,
}))

export default function Surveys() {
  const { tick } = useFilters()
  const loading = useSimulatedLoad([tick])
  const totalN = SURVEY_WAVES.reduce((a, w) => a + w.n, 0)
  const last = SURVEY_WAVES[SURVEY_WAVES.length - 1]

  return (
    <Page title="Survey Intelligence" description="The PolitIQ national tracker: six waves of fieldwork, weighted to census benchmarks. All figures on this page are demonstration values." scope={false}>
      <Panel className="col-span-12" bodyClassName="p-0" source="demo" title="Tracker at a glance">
        <dl className="grid grid-cols-2 border-t hairline md:grid-cols-5">
          {[
            { l: 'Respondents, all waves', v: <Counter value={totalN} /> },
            { l: 'Latest wave sample', v: <Counter value={last.n} /> },
            { l: 'Margin of error (95%)', v: <Counter value={last.moe * 1.96} decimals={1} prefix="±" suffix=" pts" /> },
            { l: 'Response rate', v: <Counter value={31.4} decimals={1} suffix="%" /> },
            { l: 'States covered', v: <Counter value={28} /> },
          ].map((f, i) => (
            <div key={f.l} className={`px-5 py-4 ${i < 4 ? 'border-r' : ''} hairline ${i < 2 ? 'border-b md:border-b-0' : ''}`}>
              <dt className="text-[11.5px] text-fg-muted">{f.l}</dt>
              <dd className="mt-1.5 font-display text-[24px] leading-none font-bold">{f.v}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel className="col-span-12 xl:col-span-8" title="Voting intention" subtitle="Share of decided voters, with 95% confidence interval per wave" source="demo"
        actions={<div className="hidden gap-3 sm:flex"><LegendItem color={ALLIANCE_COLOR.NDA} label="NDA" shape="line" /><LegendItem color={ALLIANCE_COLOR.INDIA} label="INDIA" shape="line" /><LegendItem color="#7d8ba0" label="Other" shape="line" /></div>}>
        {loading ? <ChartSkeleton height={300} /> : (
          <div className="h-75">
            <ResponsiveContainer>
              <ComposedChart data={intention} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={C.line} vertical={false} />
                <XAxis dataKey="wave" tick={{ fill: C.subtle }} tickLine={false} axisLine={{ stroke: C.line }} />
                <YAxis tick={{ fill: C.subtle }} tickLine={false} axisLine={false} domain={[15, 45]} ticks={[15, 20, 25, 30, 35, 40, 45]} unit="%" width={48} />
                <Tooltip content={<IntentTip />} cursor={{ stroke: C.lineStrong }} />
                <Area dataKey="ndaBand" stroke="none" fill={ALLIANCE_COLOR.NDA} fillOpacity={0.14} isAnimationActive animationDuration={700} />
                <Area dataKey="indiaBand" stroke="none" fill={ALLIANCE_COLOR.INDIA} fillOpacity={0.14} animationDuration={700} />
                {(['NDA', 'INDIA', 'Other'] as const).map((k) => (
                  <Line key={k} dataKey={k} name={k} stroke={k === 'Other' ? '#7d8ba0' : ALLIANCE_COLOR[k]} strokeWidth={2} dot={{ r: 3.5, strokeWidth: 2, stroke: C.surface, fill: k === 'Other' ? '#7d8ba0' : ALLIANCE_COLOR[k] }} animationDuration={700} />
                ))}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
        <p className="mt-2 text-[11.5px] text-fg-subtle">
          Latest lead: NDA {(last.NDA - last.INDIA).toFixed(1)} pts, inside the combined margin of error. Treat as a statistical tie.
        </p>
      </Panel>

      <Panel className="col-span-12 md:col-span-6 xl:col-span-4" title="Most important issue" subtitle={`Wave ${last.wave}, single choice`} source="demo">
        <ul className="space-y-2.5">
          {ISSUE_PRIORITY.map((d, i) => (
            <li key={d.issue}>
              <div className="mb-1 flex justify-between text-[12.5px]"><span className="text-fg-muted">{d.issue}</span><span className="num">{d.share}%</span></div>
              <div className="h-1.5 overflow-hidden rounded-full bg-ink-700">
                <motion.div className="h-full rounded-full bg-signal" initial={{ width: 0 }} animate={{ width: `${(d.share / 30) * 100}%` }} transition={{ duration: 0.6, delay: i * 0.05 }} style={{ opacity: d.issue === 'Other' ? 0.4 : 1 }} />
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="col-span-12 md:col-span-6 xl:col-span-5" title="Sample vs census" subtitle="Age profile of unweighted sample against Census benchmark" source="demo"
        actions={<div className="hidden gap-3 sm:flex"><LegendItem color={C.signal} label="Sample" /><LegendItem color="#56667c" label="Census" /></div>}>
        <div className="h-56">
          <ResponsiveContainer>
            <BarChart data={SAMPLE_DISTRIBUTION.age} margin={{ top: 6, right: 4, left: -16, bottom: 0 }} barGap={2} barCategoryGap="26%">
              <CartesianGrid stroke={C.line} vertical={false} />
              <XAxis dataKey="band" tick={{ fill: C.subtle }} tickLine={false} axisLine={{ stroke: C.line }} />
              <YAxis tick={{ fill: C.subtle }} tickLine={false} axisLine={false} unit="%" width={44} />
              <Tooltip content={<IntentTipSimple />} cursor={{ fill: 'rgba(155,170,189,0.06)' }} />
              <Bar dataKey="sample" name="Sample" fill={C.signal} radius={[3, 3, 0, 0]} animationDuration={600} />
              <Bar dataKey="census" name="Census" fill="#56667c" radius={[3, 3, 0, 0]} animationDuration={600} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <Panel className="col-span-12 md:col-span-6 xl:col-span-3" title="Sample composition" source="demo">
        <div className="space-y-4">
          {([['Gender', SAMPLE_DISTRIBUTION.gender], ['Locality', SAMPLE_DISTRIBUTION.locality], ['Interview mode', SAMPLE_DISTRIBUTION.mode]] as const).map(([label, rows]) => (
            <div key={label}>
              <p className="mb-1.5 text-[11.5px] text-fg-muted">{label}</p>
              <div className="flex h-2.5 gap-[2px] overflow-hidden rounded-xs">
                {rows.map((r, i) => (
                  <motion.span key={r.label} title={`${r.label} ${r.value}%`} style={{ background: ['#338ced', '#e76624', '#9887ef'][i], flexBasis: 0 }} initial={{ flexGrow: 0 }} animate={{ flexGrow: r.value }} transition={{ duration: 0.6 }} />
                ))}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
                {rows.map((r, i) => <LegendItem key={r.label} color={['#338ced', '#e76624', '#9887ef'][i]} label={<>{r.label} <span className="num text-fg">{r.value}%</span></>} />)}
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel className="col-span-12 md:col-span-6 xl:col-span-4" tone="paper" title="Methodology" subtitle="How the tracker is run">
        <dl className="space-y-3 text-[12.5px] leading-relaxed">
          {[
            ['Design', 'Stratified multi-stage random sample: state → assembly segment → polling-station area → household.'],
            ['Weighting', 'Raked to Census age × gender, locality, caste group and 2024 recalled vote.'],
            ['Fieldwork', 'Six waves, bi-monthly. Face-to-face (58%), CATI (31%), online panel (11%).'],
            ['Uncertainty', 'Design effect 1.6 applied. Intervals are 95% and account for weighting.'],
            ['Disclosure', 'Questionnaires, toplines and weighting targets published with each wave.'],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[84px_1fr] gap-3 border-b border-paper-line pb-3 last:border-0 last:pb-0">
              <dt className="font-semibold text-paper-ink">{k}</dt>
              <dd className="text-paper-muted">{v}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel className="col-span-12 xl:col-span-8" title="Wave log" source="demo" bodyClassName="px-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-[12.5px]">
            <thead>
              <tr className="border-b hairline text-left text-[11px] text-fg-subtle">
                {['Wave', 'Fieldwork', 'Sample', 'NDA', 'INDIA', 'Other', '95% MoE'].map((h, i) => <th key={h} className={`px-4 pb-2 font-normal ${i > 1 ? 'text-right' : ''}`}>{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {SURVEY_WAVES.map((w) => (
                <tr key={w.wave} className="transition-colors hover:bg-ink-750">
                  <td className="px-4 py-2 font-medium">{w.wave}</td>
                  <td className="px-4 py-2 text-fg-muted">{w.fieldwork}</td>
                  <td className="num px-4 py-2 text-right">{w.n.toLocaleString('en-IN')}</td>
                  <td className="num px-4 py-2 text-right">{w.NDA.toFixed(1)}</td>
                  <td className="num px-4 py-2 text-right">{w.INDIA.toFixed(1)}</td>
                  <td className="num px-4 py-2 text-right text-fg-muted">{w.Other.toFixed(1)}</td>
                  <td className="num px-4 py-2 text-right text-fg-muted">±{(w.moe * 1.96).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </Page>
  )
}

function IntentTip({ active, payload, label }: { active?: boolean; payload?: { payload: (typeof intention)[number] }[]; label?: string }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="min-w-44 rounded-sm border border-white/10 bg-ink-950/95 px-3 py-2 text-[12px] shadow-xl">
      <p className="mb-1.5 font-mono text-[10.5px] uppercase tracking-wider text-fg-subtle">{label}</p>
      {(['NDA', 'INDIA', 'Other'] as const).map((k) => (
        <p key={k} className="flex justify-between gap-4">
          <span className="text-fg-muted">{k}</span>
          <span className="num">{d[k].toFixed(1)}%</span>
        </p>
      ))}
      <p className="num mt-1.5 border-t border-white/10 pt-1.5 text-[11px] text-fg-subtle">n = {d.n.toLocaleString('en-IN')} · ±{(d.moe * 1.96).toFixed(1)} pts</p>
    </div>
  )
}

function IntentTipSimple({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-sm border border-white/10 bg-ink-950/95 px-3 py-2 text-[12px] shadow-xl">
      <p className="mb-1 font-mono text-[10.5px] text-fg-subtle">Age {label}</p>
      {payload.map((p) => <p key={p.name} className="flex justify-between gap-4"><span className="text-fg-muted">{p.name}</span><span className="num">{p.value}%</span></p>)}
    </div>
  )
}
