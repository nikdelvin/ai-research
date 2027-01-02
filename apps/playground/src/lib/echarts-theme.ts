export const OBSIDIAN_HUD_THEME_NAME = 'obsidian-hud'

export const HUD_PALETTE = ['#22d3ee', '#fb7185', '#4ade80', '#fbbf24', '#a78bfa', '#94a3b8'] as const

export const HUD_FONT_FAMILY = '"Outfit", ui-sans-serif, system-ui, sans-serif'

const HAIRLINE = 'rgba(255, 255, 255, 0.1)'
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
    fontFamily: HUD_FONT_FAMILY
  },
  title: {
    textStyle: {
      color: TEXT_PRIMARY,
      fontFamily: HUD_FONT_FAMILY,
      fontWeight: 600
    },
    subtextStyle: {
      color: AXIS_LABEL,
      fontFamily: HUD_FONT_FAMILY
    }
  },
  legend: {
    icon: 'rect',
    itemWidth: 10,
    itemHeight: 10,
    pageIconColor: '#ffffff',
    pageIconInactiveColor: '#52525b',
    textStyle: {
      color: AXIS_LABEL,
      fontFamily: HUD_FONT_FAMILY,
      fontSize: 11
    },
    pageTextStyle: {
      color: AXIS_LABEL,
      fontFamily: HUD_FONT_FAMILY
    }
  },
  tooltip: {
    backgroundColor: 'rgba(10, 10, 10, 0.96)',
    borderColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 1,
    borderRadius: 0,
    extraCssText: 'border-radius: 0 !important; box-shadow: none;',
    textStyle: {
      color: TEXT_PRIMARY,
      fontFamily: HUD_FONT_FAMILY,
      fontSize: 11
    }
  },
  categoryAxis: {
    axisLine: { show: true, lineStyle: { color: HAIRLINE } },
    axisTick: { show: false },
    axisLabel: { color: AXIS_LABEL, fontFamily: HUD_FONT_FAMILY, fontSize: 10 },
    nameTextStyle: { color: AXIS_LABEL, fontFamily: HUD_FONT_FAMILY, fontSize: 10 },
    splitLine: { show: false }
  },
  valueAxis: {
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: AXIS_LABEL, fontFamily: HUD_FONT_FAMILY, fontSize: 10 },
    nameTextStyle: { color: AXIS_LABEL, fontFamily: HUD_FONT_FAMILY, fontSize: 10 },
    splitLine: { show: true, lineStyle: { color: HAIRLINE, type: 'dashed' } }
  },
  logAxis: {
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: AXIS_LABEL, fontFamily: HUD_FONT_FAMILY, fontSize: 10 },
    nameTextStyle: { color: AXIS_LABEL, fontFamily: HUD_FONT_FAMILY, fontSize: 10 },
    splitLine: { show: true, lineStyle: { color: HAIRLINE, type: 'dashed' } }
  },
  timeAxis: {
    axisLine: { show: true, lineStyle: { color: HAIRLINE } },
    axisTick: { show: false },
    axisLabel: { color: AXIS_LABEL, fontFamily: HUD_FONT_FAMILY, fontSize: 10 },
    nameTextStyle: { color: AXIS_LABEL, fontFamily: HUD_FONT_FAMILY, fontSize: 10 },
    splitLine: { show: false }
  },
  line: {
    smooth: false,
    symbol: 'rect',
    symbolSize: 5
  },
  scatter: {
    symbol: 'rect'
  },
  effectScatter: {
    symbol: 'rect'
  },
  graph: {
    symbol: 'rect'
  },
  tree: {
    symbol: 'rect'
  },
  radar: {
    symbol: 'rect',
    shape: 'polygon'
  },
  bar: {
    itemStyle: {
      borderRadius: 0
    }
  },
  treemap: {
    itemStyle: {
      borderRadius: 0
    }
  },
  sankey: {
    itemStyle: {
      borderRadius: 0
    }
  },
  dataZoom: {
    borderRadius: 0,
    handleStyle: {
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
