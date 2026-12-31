import type { ProgressPayload } from '@data/builders/progress'
import { BioBaselineChart } from './BioBaselineChart'
import { FourFactorChart } from './FourFactorChart'
import { MetrHorizonChart } from './MetrHorizonChart'
import { ProgressEvidenceTable } from './ProgressEvidenceTable'
import { SaturationWavesChart } from './SaturationWavesChart'

interface ProgressBelowFoldDeckProps {
  readonly data: ProgressPayload
}

export const ProgressBelowFoldDeck = ({ data }: ProgressBelowFoldDeckProps) => (
  <div className="flex flex-col gap-5">
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <div className="min-h-[452px]">
        <MetrHorizonChart data={data} />
      </div>
      <div className="min-h-[452px]">
        <FourFactorChart data={data} />
      </div>
    </div>

    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <div className="min-h-[422px]">
        <SaturationWavesChart data={data} />
      </div>
      <div className="min-h-[452px]">
        <BioBaselineChart data={data} />
      </div>
    </div>

    <div className="min-h-[260px]">
      <ProgressEvidenceTable data={data} />
    </div>
  </div>
)
