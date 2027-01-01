export const OBSIDIAN_HUD_THEME_NAME = 'obsidian-hud'

export const HUD_PALETTE = ['#22d3ee', '#fb7185', '#34d399', '#fbbf24', '#a78bfa', '#94a3b8'] as const

const MONO_FONT = '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace'
const HAIRLINE = 'rgba(255, 255, 255, 0.08)'
const AXIS_LABEL = '#a1a1aa'
const TEXT_PRIMARY = '#f4f4f5'

export interface EChartsThemeLike {
  registerTheme: (themeName: string, theme: Record<string, unknown>) => void
}

export const buildObsidianHudTheme = (): Record<string, unknown> => ({
  color: [...HUD_PALETTE],
  backgroundColor: 'transparent',
  textStyle: {
    color: TEXT_PRIMARY,
    fontFamily: MONO_FONT
  },
  title: {
    textStyle: {
      color: TEXT_PRIMARY,
      fontFamily: '"Outfit", ui-sans-serif, system-ui, sans-serif',
      fontWeight: 600
    },
    subtextStyle: {
      color: AXIS_LABEL,
      fontFamily: MONO_FONT
    }
  },
  legend: {
    textStyle: {
      color: AXIS_LABEL,
      fontFamily: MONO_FONT,
      fontSize: 11
    },
    pageTextStyle: {
      color: AXIS_LABEL
    }
  },
  tooltip: {
    backgroundColor: 'rgba(9, 9, 11, 0.92)',
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    textStyle: {
      color: TEXT_PRIMARY,
      fontFamily: MONO_FONT,
      fontSize: 11
    }
  },
  categoryAxis: {
    axisLine: { show: true, lineStyle: { color: HAIRLINE } },
    axisTick: { show: false },
    axisLabel: { color: AXIS_LABEL, fontFamily: MONO_FONT, fontSize: 10 },
    splitLine: { show: false }
  },
  valueAxis: {
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: AXIS_LABEL, fontFamily: MONO_FONT, fontSize: 10 },
    splitLine: { show: true, lineStyle: { color: HAIRLINE, type: 'dashed' } }
  },
  logAxis: {
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: AXIS_LABEL, fontFamily: MONO_FONT, fontSize: 10 },
    splitLine: { show: true, lineStyle: { color: HAIRLINE, type: 'dashed' } }
  },
  timeAxis: {
    axisLine: { show: true, lineStyle: { color: HAIRLINE } },
    axisTick: { show: false },
    axisLabel: { color: AXIS_LABEL, fontFamily: MONO_FONT, fontSize: 10 },
    splitLine: { show: false }
  },
  line: {
    smooth: false,
    symbolSize: 5
  },
  bar: {
    itemStyle: {
      borderRadius: 0
    }
  },
  grid: {
    containLabel: true
  }
})

let isThemeRegistered = false

export const registerObsidianHudTheme = (echartsModule: EChartsThemeLike): void => {
  if (isThemeRegistered) return
  echartsModule.registerTheme(OBSIDIAN_HUD_THEME_NAME, buildObsidianHudTheme())
  isThemeRegistered = true
}
