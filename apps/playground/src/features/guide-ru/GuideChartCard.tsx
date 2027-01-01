import { HudChart } from '@components/HudChart'
import type {
  GuideArchetypePoint,
  GuideBubbleCycle,
  GuideDeflationQuarter,
  GuideEciPoint,
  GuideGpuSpotPoint,
  GuideMoravecPoint,
  GuideRegimePoint
} from '@data/builders/guide-ru'
import { useMemo, useState } from 'react'
import {
  buildArchetypesChart,
  buildBubbleCliometricsChart,
  buildCapabilityCostChart,
  buildGpuSpotChart,
  buildInverseMoravecChart,
  buildRegimeOddsChart,
  type GuideLocale
} from './guide-charts'

type GuideChartProps = (
  | {
      readonly kind: 'capability-cost'
      readonly eciFrontier: readonly GuideEciPoint[]
      readonly deflationQuarters: readonly GuideDeflationQuarter[]
    }
  | {
      readonly kind: 'bubble-cliometrics'
      readonly bubbleCycles: readonly GuideBubbleCycle[]
      readonly gpuSpot: readonly GuideGpuSpotPoint[]
    }
  | {
      readonly kind: 'inverse-moravec'
      readonly points: readonly GuideMoravecPoint[]
    }
  | {
      readonly kind: 'regime-odds'
      readonly regime2030: readonly GuideRegimePoint[]
      readonly regime2040: readonly GuideRegimePoint[]
    }
  | {
      readonly kind: 'builder-archetypes'
      readonly archetypes: readonly GuideArchetypePoint[]
    }
) & {
  readonly locale?: GuideLocale
}

export const GuideChartCard = (props: GuideChartProps) => {
  const locale: GuideLocale = props.locale ?? 'en'
  const isRu = locale === 'ru'
  const [bubbleMode, setBubbleMode] = useState<'history' | 'gpu'>('history')
  const [regimeMode, setRegimeMode] = useState<'both' | '2030' | '2040'>('both')

  const bundle = useMemo(() => {
    switch (props.kind) {
      case 'capability-cost':
        return buildCapabilityCostChart(props.eciFrontier, props.deflationQuarters, locale)
      case 'bubble-cliometrics':
        return bubbleMode === 'history'
          ? buildBubbleCliometricsChart(props.bubbleCycles, locale)
          : buildGpuSpotChart(props.gpuSpot, locale)
      case 'inverse-moravec':
        return buildInverseMoravecChart(props.points, locale)
      case 'regime-odds':
        return buildRegimeOddsChart(props.regime2030, props.regime2040, regimeMode, locale)
      case 'builder-archetypes':
        return buildArchetypesChart(props.archetypes, locale)
    }
  }, [bubbleMode, locale, props, regimeMode])

  if (props.kind === 'bubble-cliometrics') {
    return (
      <div className="my-5 space-y-2">
        <fieldset
          className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0"
          aria-label={isRu ? 'Режим графика пузырей' : 'Bubble chart view mode'}
        >
          <button
            type="button"
            onClick={() => setBubbleMode('history')}
            className={`btn btn-xs font-mono-tabular ${bubbleMode === 'history' ? 'btn-warning' : 'btn-ghost border border-base-content/15 text-base-content/65'}`}
          >
            {isRu ? 'Исторические пузыри (1840–2026)' : 'Historical Bubbles (1840–2026)'}
          </button>
          <button
            type="button"
            onClick={() => setBubbleMode('gpu')}
            className={`btn btn-xs font-mono-tabular ${bubbleMode === 'gpu' ? 'btn-warning' : 'btn-ghost border border-base-content/15 text-base-content/65'}`}
          >
            {isRu ? 'Аренда GPU: On-Demand vs. спот' : 'GPU On-Demand vs. Spot Decay'}
          </button>
        </fieldset>
        <HudChart
          option={bundle.option}
          csvRows={bundle.csvRows}
          csvFilename={bundle.csvFilename}
          heightPx={340}
          title={
            bubbleMode === 'history'
              ? isRu
                ? 'Пик CapEx (% ВВП) и срок службы актива в 8 техно-циклах'
                : 'Peak CapEx (% GDP) vs. Asset Useful Life Across 8 Tech Cycles'
              : isRu
                ? 'CoreWeave On-Demand vs. спот и нормализованная цена $/H100e-ч'
                : 'CoreWeave On-Demand vs. Spot & Compute-Normalized $/H100e-hr'
          }
          subtitle={
            bubbleMode === 'history'
              ? isRu
                ? 'Малиновый столбец — текущий цикл ИИ · бирюзовая линия — срок службы актива (лет)'
                : 'Crimson bar = ongoing AI cycle · cyan line = core physical asset life (years)'
              : isRu
                ? 'Срез декабря 2026 · спот-обрывы бьют по закредитованным неооблакам'
                : 'Live Dec 2026 snapshot · spot cliffs expose short-duration neocloud risk'
          }
          sourceBadge={bubbleMode === 'history' ? 'v_historical_bubble_cliometrics' : 'v_gpu_spot_depreciation'}
          ariaLabel={
            bubbleMode === 'history'
              ? isRu
                ? 'График исторических пузырей: CapEx к ВВП и срок службы актива'
                : 'Historical tech bubbles CapEx to GDP and asset useful life chart'
              : isRu
                ? 'График сравнения цен GPU On-Demand и спот'
                : 'GPU spot rental versus on-demand repricing chart'
          }
        />
      </div>
    )
  }

  if (props.kind === 'regime-odds') {
    return (
      <div className="my-5 space-y-2">
        <fieldset
          className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0"
          aria-label={isRu ? 'Горизонт прогноза режимов' : 'Regime forecast horizon'}
        >
          {(['both', '2030', '2040'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setRegimeMode(m)}
              className={`btn btn-xs font-mono-tabular ${regimeMode === m ? 'btn-primary' : 'btn-ghost border border-base-content/15 text-base-content/65'}`}
            >
              {m === 'both'
                ? isRu
                  ? 'Сравнить 2030 и 2040'
                  : 'Compare 2030 & 2040'
                : isRu
                  ? `Горизонт ${m}`
                  : `${m} Horizon`}
            </button>
          ))}
        </fieldset>
        <HudChart
          option={bundle.option}
          csvRows={bundle.csvRows}
          csvFilename={bundle.csvFilename}
          heightPx={330}
          title={
            isRu
              ? 'Конкурирующие будущие режимы (A–E) — априорные оценки'
              : 'Competing Future Regimes (A–E) — Pre-Registered Priors'
          }
          subtitle={
            isRu
              ? 'Σ = 100% на горизонт · Режим E = сдувание пузыря / пауза · не консенсус'
              : 'Σ = 100% per horizon · Regime E = CapEx Bubble Reset / Digestion · not consensus'
          }
          sourceBadge="forecasts · macro_regime"
          ariaLabel={
            isRu
              ? 'Априорные вероятности режимов A–E на 2030 и 2040 годы'
              : 'Pre-registered probability priors for Regimes A through E in 2030 and 2040'
          }
        />
      </div>
    )
  }

  const meta =
    props.kind === 'capability-cost'
      ? {
          title: isRu
            ? 'Возможности ИИ вверх vs. цена токенов вниз (лог. шкала)'
            : 'AI Frontier Capability Up vs. Token Price Down (Log Scale)',
          subtitle: isRu
            ? 'Балл потолка Epoch ECI (слева) и мин. $/1 млн токенов при фиксированном качестве (справа)'
            : 'Epoch ECI frontier score (left) vs. lowest $/1M blended tokens at fixed quality (right)',
          sourceBadge: isRu ? 'Линзы 01 и 03' : 'Lenses 01 & 03',
          ariaLabel: isRu
            ? 'Рост возможностей ИИ против падения стоимости инференса'
            : 'AI capability score growth versus constant-quality inference cost deflation'
        }
      : props.kind === 'inverse-moravec'
        ? {
            title: isRu
              ? 'Обратный закон Моравека: возраст навыка vs. сила ИИ'
              : 'The Inverse-Moravec Curve: Evolutionary Age vs. AI Mastery',
            subtitle: isRu
              ? '12 нейроподсистем · зелёный = люди · янтарный = смешанно · малиновый = ИИ'
              : '12 neural subsystems · green = human-led · amber = mixed · crimson = AI-led',
            sourceBadge: 'v_cognition_inverse_moravec_panel',
            ariaLabel: isRu
              ? 'Эволюционный возраст 12 подсистем мозга в сравнении с ИИ'
              : 'Evolutionary age of 12 human brain subsystems compared with AI mastery'
          }
        : {
            title: isRu
              ? '9 пост-ИИ архетипов продуктов (4 оси — без единого ранга)'
              : '9 Post-AI Builder Archetypes (Four-Axis Profile — No Scalar Rank)',
            subtitle: isRu
              ? 'Составные оси 1–5 только для визуального сравнения · pooledArchetypeScore = null'
              : 'Stacked 1–5 axes for visual comparison only · pooledArchetypeScore = null',
            sourceBadge: 'v_post_ai_archetypes',
            ariaLabel: isRu
              ? 'Четырёхосевое сравнение девяти пост-ИИ архетипов бизнеса'
              : 'Stacked four-axis comparison of nine post-AI business archetypes'
          }

  return (
    <div className="my-5">
      <HudChart
        option={bundle.option}
        csvRows={bundle.csvRows}
        csvFilename={bundle.csvFilename}
        heightPx={props.kind === 'inverse-moravec' ? 390 : props.kind === 'builder-archetypes' ? 350 : 330}
        title={meta.title}
        subtitle={meta.subtitle}
        sourceBadge={meta.sourceBadge}
        ariaLabel={meta.ariaLabel}
      />
    </div>
  )
}
