import { ImageResponse } from "next/og";

/**
 * Link preview for the whole site. Pages with their own `openGraph` name it through `shareTags` in `lib/site.ts`.
 * `next/og` cannot read CSS variables, so the colours are copied from
 * `app/globals.css` (--paper, --ink, --muted, --mark, --wave).
 */
const paper = "#121314";
const ink = "#e6e2d8";
const muted = "#a39e96";
const mark = "#e2b15a";
const wave = "#5c616a";

export const alt = "Echo — music similarity, with the evidence. Compare two tracks; a human decides.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

// Two rows of bars; the middle stretch of both is the matched segment.
const BARS = [18, 34, 26, 48, 30, 56, 40, 64, 52, 70, 58, 66, 44, 60, 36, 50, 28, 42, 22, 32];
const MATCH = new Set([7, 8, 9, 10, 11, 12]);

function Row({ shift }: { shift: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, height: 80 }}>
      {BARS.map((_, i) => (
        <div key={i} style={{ width: 14, height: BARS[(i + shift) % BARS.length], borderRadius: 7, backgroundColor: MATCH.has(i) ? mark : wave }} />
      ))}
    </div>
  );
}

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: size.width, height: size.height, display: "flex", flexDirection: "column", justifyContent: "space-between", backgroundColor: paper, padding: "80px 96px" }}>
        <div style={{ display: "flex", fontSize: 26, color: mark }}>Concept prototype · a human decides</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Row shift={0} />
          <Row shift={3} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 88, lineHeight: 1.05, letterSpacing: "-2px", color: ink }}>Echo</div>
          <div style={{ display: "flex", marginTop: 16, fontSize: 34, color: muted }}>Music similarity, with the evidence</div>
        </div>
      </div>
    ),
    size,
  );
}
