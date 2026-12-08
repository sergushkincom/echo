import { formatClock } from "@/lib/format";

const W = 1000;
const H = 72;

function px(value: number) {
  return Math.round(value * 100) / 100;
}

/**
 * One waveform, centre-out hairlines, the same drawing as the report.
 * Amber is absent: a file on its own is not a match.
 */
export function WaveformStrip({
  peaks,
  durationSec,
  label,
  draw = false,
  marker = "file",
}: {
  peaks: number[];
  durationSec: number;
  label: string;
  draw?: boolean;
  marker?: "file" | "sample";
}) {
  const step = peaks.length > 0 ? W / peaks.length : W;
  const mid = H / 2;
  return (
    <div data-waveform={marker}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className={draw ? "wave-in block h-[72px] w-full" : "block h-[72px] w-full"}
        role="img"
        aria-label={label}
      >
        <line x1={0} x2={W} y1={mid} y2={mid} stroke="var(--rule)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {peaks.map((peak, i) => {
          const h = px(Math.max(1.5, Math.max(0, Math.min(1, peak)) * (H - 12)));
          const x = px(i * step + step / 2);
          return (
            <line
              key={i}
              x1={x}
              x2={x}
              y1={px(mid - h / 2)}
              y2={px(mid + h / 2)}
              stroke="var(--wave)"
              strokeWidth="1.25"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
      </svg>
      <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums text-muted">
        <span>00:00</span>
        <span>{formatClock(durationSec)}</span>
      </div>
    </div>
  );
}
