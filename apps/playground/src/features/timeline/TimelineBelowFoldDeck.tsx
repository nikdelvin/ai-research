import type { TimelinePayload } from '@data/builders/timeline'
import { ProvenanceCitationCharts } from './ProvenanceCitationCharts'
import { UnifiedTimelineReader } from './UnifiedTimelineReader'

interface TimelineBelowFoldDeckProps {
  readonly data: TimelinePayload
}

export const TimelineBelowFoldDeck = ({ data }: TimelineBelowFoldDeckProps) => (
  <div className="flex flex-col gap-5">
    <ProvenanceCitationCharts data={data} />
    <div className="min-h-[420px]">
      <UnifiedTimelineReader data={data} />
    </div>
  </div>
)
