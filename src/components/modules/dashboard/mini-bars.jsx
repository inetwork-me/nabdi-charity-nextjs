'use client'

// Dashboard spending mini chart (A 28:5616 «الصرف في 1448», map §3.1): frame bars, not the Reports Chart Card — plot
// ~140 high, 4 grid lines (border), bars 16 wide with a rounded top, the value (Caption 12) above each bar, the current
// month in chart-2 with a muted value (the same "so far" rule as Reports). Chronological; Arabic starts at the right.
// Never gold. The drawing is aria-hidden; a visually hidden table carries the numbers. The whole plot links to Reports
// (mouse); keyboard users get the card's «افتح التقارير» button (one tab stop, no duplicate link).
// The plot grows with its card (equal-height row): 184 minimum, bars stretch to the card's height (user 2026-12-22).
import * as React from 'react'
import { useLocale } from 'next-intl'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, XAxis, YAxis } from 'recharts'
import { cn } from '@/lib/utils'
import { Link } from '@/i18n/navigation'
import { ChartContainer, formatNumber } from '@/components/ui/chart'
import { useMediaQuery } from '@/hooks/use-media-query'

const fmt = (v) => formatNumber(v, { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export function MiniBars({ data, href, linkLabel, tableCaption, tableHeaders }) {
  const locale = useLocale()
  const animate = !useMediaQuery('(prefers-reduced-motion: reduce)')
  const max = Math.max(0, ...data.map((d) => d.value ?? 0))
  const top = Math.max(10, Math.ceil((max * 1.15) / 10) * 10)
  const ticks = [0, top / 3, (top * 2) / 3, top]
  const config = { value: { label: tableCaption, color: 'var(--chart-1)' } }

  const renderValue = (p) => {
    const d = data[p.index]
    const box = p.x != null ? p : (p.viewBox ?? {})
    if (!d || box.x == null) return null
    return (
      <text x={Number(box.x) + Number(box.width) / 2} y={Number(box.y) - 4} textAnchor="middle" fontSize={12} className={cn('tabular-nums', d.current ? 'fill-muted-foreground' : 'fill-foreground')}>
        {fmt(d.value)}
      </text>
    )
  }

  const chart = (
    <ChartContainer config={config} aria-hidden="true" className="aspect-auto min-h-[184px] w-full flex-1" initialDimension={{ width: 312, height: 184 }}>
      <BarChart data={data} margin={{ top: 20, right: 0, left: 0, bottom: 0 }} barCategoryGap={4}>
        <CartesianGrid vertical={false} />
        <YAxis hide domain={[0, top]} ticks={ticks} />
        <XAxis dataKey="label" reversed={locale === 'ar'} tickLine={false} axisLine={false} tickMargin={6} height={24} interval={0} fontSize={12} />
        <Bar dataKey="value" barSize={16} radius={[4, 4, 0, 0]} isAnimationActive={animate}>
          {data.map((d) => (
            <Cell key={d.key} fill={d.current ? 'var(--chart-2)' : 'var(--chart-1)'} />
          ))}
          <LabelList dataKey="value" content={renderValue} />
        </Bar>
      </BarChart>
    </ChartContainer>
  )

  return (
    <div data-slot="mini-bars" className="flex min-h-[184px] min-w-0 flex-1 flex-col">
      {href ? (
        <Link href={href} tabIndex={-1} aria-hidden="true" title={linkLabel} className="flex flex-1 flex-col rounded-lg no-underline" data-testid="dash-spend-chart">
          {chart}
        </Link>
      ) : (
        chart
      )}
      <table className="sr-only">
        <caption>{tableCaption}</caption>
        <thead>
          <tr>
            <th scope="col">{tableHeaders?.[0]}</th>
            <th scope="col">{tableHeaders?.[1]}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.key}>
              <th scope="row">{d.srLabel ?? d.label}</th>
              <td>{fmt(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
