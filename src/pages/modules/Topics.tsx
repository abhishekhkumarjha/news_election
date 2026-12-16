import { Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { EChart } from '../../components/EChart'
import { Page } from '../../components/Page'
import { ChartSkeleton, ChartTip, compact, Delta, LegendItem, Panel, Segmented, useSimulatedLoad } from '../../components/ui'
import { NETWORK, TOPIC_CLUSTER_COLOR, TOPIC_STATE_MATRIX, TOPIC_WEEKS, TOPICS } from '../../data/demo'
import { useFilters } from '../../lib/filters'
import { C, PARTY_COLOR, SEQ, SENTIMENT } from '../../lib/theme'

const STREAM = [
  { id: 'jobs', c: '#e76624' },
  { id: 'prices', c: '#338ced' },
  { id: 'msp', c: '#e24d8b' },
  { id: 'water', c: '#0aac23' },
  { id: 'delim', c: '#9887ef' },
]

export default function Topics() {
  const { range, tick } = useFilters()
  const loading = useSimulatedLoad([range, tick])
  const [sort, setSort] = useState<'volume' | 'change'>('volume')
  const list = useMemo(() => [...TOPICS].sort((a, b) => (sort === 'volume' ? b.volume - a.volume : b.change - a.change)), [sort])
  const emerging = TOPICS.filter((t) => t.emerging)

  return (
    <Page title="Topic Intelligence" description="What political conversation is about, how issues cluster, and which ones are breaking out.">
      <Panel className="col-span-12 lg:col-span-5" title="Trending topics" source="demo"
        actions={<Segmented label="Sort topics" size="xs" value={sort} onChange={setSort} options={[{ value: 'volume', label: 'Volume' }, { value: 'change', label: 'Momentum' }]} />}
        bodyClassName="px-0">
        <ol className="divide-y divide-white/5">
          {list.slice(0, 9).map((t, i) => (
            <li key={t.id} className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-ink-750">
              <span className="num w-4 text-[11px] text-fg-subtle">{i + 1}</span>
              <span className="size-2 shrink-0 rounded-full" style={{ background: TOPIC_CLUSTER_COLOR[t.cluster] }} title={t.cluster} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] text-fg">{t.name}</span>
                <span className="flex items-center gap-2 text-[11px] text-fg-subtle">
                  {t.cluster}
                  {t.emerging && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-xs bg-signal/10 px-1.5 py-px font-mono text-[9.5px] uppercase tracking-wider text-signal">
                      <Sparkles size={9} aria-hidden /> Emerging
                    </span>
                  )}
                </span>
              </span>
              <span className="num w-14 text-right text-[12px]">{compact(t.volume)}</span>
              <span className="w-16 text-right"><Delta value={t.change} /></span>
              <span className="relative hidden h-2.5 w-14 sm:block" title={`Sentiment ${t.sentiment.toFixed(2)}`}>
                <span className="absolute inset-y-0 left-1/2 w-px bg-white/15" />
                <span className="absolute top-0.5 h-1.5 rounded-[2px]" style={{
                  background: t.sentiment >= 0 ? SENTIMENT.positive : SENTIMENT.negative,
                  left: t.sentiment >= 0 ? '50%' : `${50 - Math.abs(t.sentiment) * 50}%`,
                  width: `${Math.abs(t.sentiment) * 50}%`,
                }} />
              </span>
            </li>
          ))}
        </ol>
        <p className="px-4 pt-2 text-[11px] text-fg-subtle">Right column: tone of coverage, negative ← → positive.</p>
      </Panel>

      <Panel className="col-span-12 lg:col-span-7" title="Issue intelligence network" subtitle="Parties, issues, states and candidates linked by co-occurrence in coverage. Hover a node to trace its connections." source="demo">
        <Network />
      </Panel>

      <Panel className="col-span-12 xl:col-span-8" title="Topic evolution" subtitle="Weekly mentions of the five largest issues — last six months" source="demo"
>
        {loading ? <ChartSkeleton height={260} /> : (
          <div className="h-65">
            <ResponsiveContainer>
              <AreaChart data={TOPIC_WEEKS} margin={{ top: 8, right: 4, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={C.line} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: C.subtle }} tickLine={false} axisLine={{ stroke: C.line }} minTickGap={40} />
                <YAxis tick={{ fill: C.subtle }} tickLine={false} axisLine={false} tickFormatter={compact} width={48} />
                <Tooltip content={<ChartTip />} cursor={{ stroke: C.lineStrong }} />
                {STREAM.map((s) => (
                  <Area key={s.id} type="basis" dataKey={s.id} name={TOPICS.find((t) => t.id === s.id)!.name} stackId="s" stroke={s.c} strokeWidth={1.25} fill={s.c} fillOpacity={0.32} animationDuration={700} />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">{STREAM.map((s) => <LegendItem key={s.id} color={s.c} label={TOPICS.find((t) => t.id === s.id)!.name} />)}</div>
      </Panel>

      <Panel className="col-span-12 md:col-span-6 xl:col-span-4" title="Emerging issues" subtitle="Topics whose volume is accelerating" source="demo">
        <ul className="space-y-3">
          {emerging.map((t) => (
            <li key={t.id} className="rounded-sm border hairline p-3 transition-colors hover:border-white/20">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[13px] font-medium">{t.name}</p>
                <Delta value={t.change} />
              </div>
              <p className="mt-1 text-[12px] leading-relaxed text-fg-muted">
                {compact(t.volume)} mentions this period. Coverage tone {t.sentiment < -0.2 ? 'strongly negative' : t.sentiment < 0 ? 'mildly negative' : 'positive'}; first crossed the alert threshold in the {t.cluster.toLowerCase()} cluster.
              </p>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="col-span-12 md:col-span-6 xl:col-span-5" title="Topic clusters" subtitle="Mention volume by issue, grouped by cluster" source="demo">
        <EChart
          ariaLabel="Treemap of topic clusters"
          height={300}
          option={{
            tooltip: { formatter: (p: unknown) => { const x = p as { name: string; value: number }; return `${x.name}<br/><b style="font-family:Geist Mono Variable">${x.value.toLocaleString('en-IN')}</b> mentions` } },
            series: [{
              type: 'treemap', roam: false, nodeClick: false, breadcrumb: { show: false }, top: 0, left: 0, right: 0, bottom: 0,
              itemStyle: { borderColor: C.surface, borderWidth: 2, gapWidth: 2 },
              label: { color: C.fg, fontSize: 11, fontFamily: 'Geist Variable', overflow: 'truncate' },
              upperLabel: { show: false },
              levels: [{ itemStyle: { borderWidth: 0, gapWidth: 3 } }, { itemStyle: { gapWidth: 2 } }],
              data: Object.entries(TOPIC_CLUSTER_COLOR).map(([cl, col]) => ({
                name: cl,
                itemStyle: { color: col },
                children: TOPICS.filter((t) => t.cluster === cl).map((t) => ({ name: t.name, value: t.volume, itemStyle: { color: col, opacity: 0.55 + Math.min(0.4, t.volume / 120000) } })),
              })),
            }],
          }}
        />
      </Panel>

      <Panel className="col-span-12 xl:col-span-7" title="Where each issue lands" subtitle="Share of each state's political coverage taken by the issue (%)" source="demo"
        actions={<div className="hidden items-center gap-2 sm:flex"><span className="num text-[10.5px] text-fg-subtle">4%</span><span className="flex h-1.5 w-20 overflow-hidden rounded-full">{SEQ.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}</span><span className="num text-[10.5px] text-fg-subtle">28%</span></div>}>
        <div className="overflow-x-auto">
          <div className="min-w-[620px]">
            <EChart
              ariaLabel="Heatmap of topic share by state"
              height={300}
              option={{
                grid: { left: 150, right: 8, top: 8, bottom: 26 },
                tooltip: { formatter: (p: unknown) => { const x = p as { value: [number, number, number] }; return `${TOPIC_STATE_MATRIX.topics[x.value[1]]} · <b>${TOPIC_STATE_MATRIX.states[x.value[0]]}</b><br/><span style="font-family:Geist Mono Variable">${x.value[2]}%</span> of coverage` } },
                xAxis: { type: 'category', data: TOPIC_STATE_MATRIX.states, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: C.muted, fontFamily: 'Geist Mono Variable', fontSize: 10.5 } },
                yAxis: { type: 'category', data: TOPIC_STATE_MATRIX.topics, inverse: true, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: C.muted, fontSize: 11 } },
                visualMap: { show: false, min: 4, max: 28, inRange: { color: SEQ } },
                series: [{ type: 'heatmap', data: TOPIC_STATE_MATRIX.cells, itemStyle: { borderColor: C.surface, borderWidth: 2, borderRadius: 2 }, emphasis: { itemStyle: { borderColor: C.fg, borderWidth: 1 } } }],
              }}
            />
          </div>
        </div>
      </Panel>
    </Page>
  )
}

const KIND_STYLE: Record<string, { color: string; label: string; symbol: string }> = {
  party: { color: '#9BAABD', label: 'Party (party colour)', symbol: 'circle' },
  issue: { color: C.signal, label: 'Issue', symbol: 'circle' },
  state: { color: '#9887ef', label: 'State', symbol: 'roundRect' },
  person: { color: '#d28e05', label: 'Candidate (fictional)', symbol: 'diamond' },
}

function Network() {
  const option = useMemo(() => ({
    tooltip: { formatter: (p: unknown) => { const x = p as { dataType: string; name: string; data: { kind?: string; value?: number } }; return x.dataType === 'edge' ? `Co-mention weight <b style="font-family:Geist Mono Variable">${x.data.value}</b>` : `<b>${x.name}</b><br/><span style="color:#9BAABD">${KIND_STYLE[x.data.kind!].label}</span>` } },
    series: [{
      type: 'graph' as const,
      layout: 'force' as const,
      roam: true,
      draggable: true,
      force: { repulsion: 170, edgeLength: [40, 100], gravity: 0.18, friction: 0.2 },
      zoom: 0.9,
      label: { show: true, position: 'right' as const, color: C.muted, fontSize: 10.5, fontFamily: 'Geist Variable' },
      lineStyle: { color: 'source', opacity: 0.35, width: 1, curveness: 0.12 },
      emphasis: { focus: 'adjacency' as const, label: { color: C.fg }, lineStyle: { width: 2.2, opacity: 0.9 } },
      blur: { itemStyle: { opacity: 0.12 }, lineStyle: { opacity: 0.04 }, label: { opacity: 0.15 } },
      data: NETWORK.nodes.map((n) => {
        const st = KIND_STYLE[n.kind]
        const color = n.kind === 'party' ? (PARTY_COLOR[n.name] ?? st.color) : st.color
        return {
          id: n.id, name: n.name, kind: n.kind,
          symbol: st.symbol,
          symbolSize: n.kind === 'party' ? 14 + n.weight * 1.6 : n.kind === 'issue' ? 8 + n.weight * 1.6 : 11,
          itemStyle: { color, borderColor: C.surface, borderWidth: 2 },
          label: { show: n.kind !== 'issue' || n.weight > 3 },
        }
      }),
      links: NETWORK.links.map((l) => ({ ...l, lineStyle: { width: 0.5 + l.value * 0.25 } })),
    }],
  }), [])
  return (
    <div>
      <div className="grid-field rounded-sm">
        <EChart ariaLabel="Network graph of parties, issues, states and candidates" height={360} option={option} />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {Object.entries(KIND_STYLE).map(([k, v]) => (
          <LegendItem key={k} color={v.color} label={v.label} />
        ))}
        <span className="ml-auto text-[11px] text-fg-subtle">Scroll to zoom · drag nodes</span>
      </div>
    </div>
  )
}
