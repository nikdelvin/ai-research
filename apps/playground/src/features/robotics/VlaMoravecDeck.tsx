import type { RoboticsPayload } from '@data/builders/robotics'
import { humanizeToken } from './robotics-engine'

interface VlaMoravecDeckProps {
  readonly data: RoboticsPayload
}

export const VlaMoravecDeck = ({ data }: VlaMoravecDeckProps) => {
  const m = data.meta

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <section className="border border-base-content/10 bg-base-200/70 p-4">
        <h3 className="font-display text-sm font-semibold text-base-content">
          Data Disclosure &amp; Intervention Audit
        </h3>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <div className="border border-base-content/10 bg-base-300/40 p-2.5 text-center">
            <div className="font-mono-tabular text-xl font-bold text-primary">
              {m.vlaTeleopDisclosedCount}/{m.vlaModelCount}
            </div>
            <div className="font-mono-tabular text-[10px] text-base-content/55">Teleop Hours</div>
          </div>
          <div className="border border-base-content/10 bg-base-300/40 p-2.5 text-center">
            <div className="font-mono-tabular text-xl font-bold text-secondary">
              {m.vlaSimDisclosedCount}/{m.vlaModelCount}
            </div>
            <div className="font-mono-tabular text-[10px] text-base-content/55">Sim Hours</div>
          </div>
          <div className="border border-base-content/10 bg-base-300/40 p-2.5 text-center">
            <div className="font-mono-tabular text-xl font-bold text-error">
              {m.vlaInterventionDisclosedCount}/{m.vlaModelCount}
            </div>
            <div className="font-mono-tabular text-[10px] text-base-content/55">Prod Interv. %</div>
          </div>
        </div>
        <p className="font-mono-tabular mt-2.5 text-[10px] leading-relaxed text-warning/85">
          Anti-pooling rule: never sum real-world teleop hours (88–10,000 h) with synthetic sim/video hours (GR00T N1:
          827 h sim vs. 88 h real = 9.4×). Continuous production human-intervention rate stays 0.0% disclosed.
        </p>
      </section>

      <section className="border border-base-content/10 bg-base-200/70 p-4">
        <h3 className="font-display text-sm font-semibold text-base-content">Architecture &amp; Openness Split</h3>
        <div className="mt-2 flex flex-col gap-1.5">
          {Object.entries(data.vla.byArchitecture).map(([arch, count]) => (
            <div key={arch} className="flex items-center justify-between font-mono-tabular text-xs">
              <span className="text-base-content/75">{humanizeToken(arch)}</span>
              <span className="badge badge-outline badge-xs border-base-content/20 text-base-content">{count}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-1 border-t border-base-content/10 pt-2">
          {Object.entries(data.vla.byOpenness).map(([tier, count]) => (
            <span key={tier} className="badge badge-ghost badge-xs font-mono-tabular text-base-content/75">
              {tier.slice(0, 2).toUpperCase()}: {count}
            </span>
          ))}
        </div>
      </section>

      <section className="border border-base-content/10 bg-base-200/70 p-4">
        <h3 className="font-display text-sm font-semibold text-base-content">
          Moravec 2.0: Control Hz vs. Reliability
        </h3>
        <ul className="mt-2 flex flex-col gap-2 text-xs leading-relaxed text-base-content/75">
          <li>
            <span className="font-mono-tabular text-primary">3 Hz → 1,000 Hz:</span> Hierarchical dual-system stacks
            (Helix 200 Hz, Helix 02 S0 1 kHz) decouple slow S2 VLM reasoning from fast S1/S0 motor loops.
          </li>
          <li>
            <span className="font-mono-tabular text-warning">Closed-world gap:</span> Demo videos cannot bound MTBF,
            thermal throttling, contact-rich recovery, or teleop ratio 1:N in unstructured workplaces.
          </li>
          <li>
            <span className="font-mono-tabular text-error">OPEX link:</span> Undisclosed intervention rates directly
            dominate TCO sensitivity (1:3 = $107.3k vs. 1:20 = $15.9k per 2-shift FTE).
          </li>
        </ul>
      </section>
    </div>
  )
}
