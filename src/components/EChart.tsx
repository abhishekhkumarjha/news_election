import * as echarts from 'echarts/core'
import { GraphChart, HeatmapChart, TreemapChart } from 'echarts/charts'
import { CalendarComponent, GridComponent, TooltipComponent, VisualMapComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'

echarts.use([GraphChart, HeatmapChart, TreemapChart, CalendarComponent, GridComponent, TooltipComponent, VisualMapComponent, CanvasRenderer])
import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { C } from '../lib/theme'

type Opt = EChartsOption

const base: Opt = {
  backgroundColor: 'transparent',
  textStyle: { fontFamily: 'Geist Variable, ui-sans-serif', color: C.muted },
  tooltip: {
    backgroundColor: 'rgba(5,15,29,0.96)',
    borderColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    padding: [8, 12],
    textStyle: { color: C.fg, fontSize: 12, fontFamily: 'Geist Variable' },
    extraCssText: 'border-radius:5px;box-shadow:0 12px 32px rgba(0,0,0,.45);',
  },
}

export function EChart({
  option,
  height = 280,
  onClick,
  ariaLabel,
}: {
  option: Opt
  height?: number | string
  onClick?: (p: echarts.ECElementEvent) => void
  ariaLabel: string
}) {
  const el = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const reduce = useReducedMotion()
  const clickRef = useRef(onClick)
  clickRef.current = onClick

  useEffect(() => {
    if (!el.current) return
    const c = echarts.init(el.current, undefined, { renderer: 'canvas' })
    chart.current = c
    c.on('click', (p) => clickRef.current?.(p as echarts.ECElementEvent))
    const ro = new ResizeObserver(() => c.resize())
    ro.observe(el.current)
    return () => {
      ro.disconnect()
      c.dispose()
      chart.current = null
    }
  }, [])

  useEffect(() => {
    chart.current?.setOption(
      {
        ...base,
        animation: !reduce,
        animationDuration: 500,
        animationEasing: 'quarticOut',
        ...option,
        tooltip: { ...(base.tooltip as object), ...((option.tooltip as object) ?? {}) },
      },
      { notMerge: false, lazyUpdate: true },
    )
  }, [option, reduce])

  return <div ref={el} role="img" aria-label={ariaLabel} style={{ height, width: '100%' }} />
}
