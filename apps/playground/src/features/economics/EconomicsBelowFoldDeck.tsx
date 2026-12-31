import type { EconomicsPayload } from '@data/builders/economics'
import { ApiEconomicsPanel } from './ApiEconomicsPanel'
import { CostDeflationChart } from './CostDeflationChart'
import { EconomicsEvidenceTable } from './EconomicsEvidenceTable'
import { ProliferationLagChart } from './ProliferationLagChart'

interface EconomicsBelowFoldDeckProps {
  readonly data: EconomicsPayload
}

export const EconomicsBelowFoldDeck = ({ data }: EconomicsBelowFoldDeckProps) => (
  <div className="flex flex-col gap-5">
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <div className="min-h-[492px]">
        <CostDeflationChart data={data} />
      </div>
      <div className="min-h-[536px]">
        <ApiEconomicsPanel data={data} />
      </div>
    </div>

    <div className="min-h-[492px]">
      <ProliferationLagChart data={data} />
    </div>

    <div className="min-h-[260px]">
      <EconomicsEvidenceTable data={data} />
    </div>
  </div>
)
