import type { CorporaPayload } from '@data/builders/corpora'
import { CorporaExplorerTabs } from './CorporaExplorerTabs'
import { FieldQuadrantChart } from './FieldQuadrantChart'
import { OpenCorpusTreemapChart } from './OpenCorpusTreemapChart'
import { SlopBotAttritionChart } from './SlopBotAttritionChart'
import { UsageLitigationChart } from './UsageLitigationChart'

interface CorporaBelowFoldDeckProps {
  readonly data: CorporaPayload
}

export const CorporaBelowFoldDeck = ({ data }: CorporaBelowFoldDeckProps) => (
  <div className="flex flex-col gap-5">
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <div className="min-h-[430px]">
        <FieldQuadrantChart data={data} />
      </div>
      <div className="min-h-[430px]">
        <OpenCorpusTreemapChart data={data} />
      </div>
    </div>

    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <div className="min-h-[420px]">
        <SlopBotAttritionChart data={data} />
      </div>
      <div className="min-h-[420px]">
        <UsageLitigationChart data={data} />
      </div>
    </div>

    <div className="min-h-[420px]">
      <CorporaExplorerTabs data={data} />
    </div>
  </div>
)
