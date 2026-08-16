import { seededRand } from "@/lib/layout";
import { Tag } from "@/lib/model";
import { SEASONS } from "../palette";

interface LeafVisualProps {
  id: string;
  actionable: boolean;
  tagIds: string[];
  tags: Tag[];
  season: keyof typeof SEASONS;
}

/**
 * A leaf node's canopy clump: layered blobs in three seasonal tones — deep
 * shadow silhouette at the back, mid-tone body, small catch-light pads on
 * top — so branch tips read as full, painterly foliage rather than flat
 * cut-out leaves. Every blob position is seeded from the node id, so a
 * clump's shape is stable across renders.
 */
export function LeafVisual({ id, actionable, tagIds, tags, season }: LeafVisualProps) {
  const rng = seededRand(id + ":leaf");
  const [deep, mid, light] = SEASONS[season].leaves;
  const sprinkle = SEASONS[season].sprinkle;

  const j = (amt: number) => (rng() * 2 - 1) * amt;
  const clumpScale = (0.9 + rng() * 0.25).toFixed(2);
  const clumpRot = j(8).toFixed(1);

  // back silhouette (deep), body (mid), catch-lights (light)
  const backBlobs = [
    { x: j(2), y: -14 + j(2), r: 14.5 + rng() * 2.5 },
    { x: -10.5 + j(2), y: -9 + j(2), r: 9 + rng() * 2 },
    { x: 10 + j(2), y: -10 + j(2), r: 9 + rng() * 2 },
    { x: j(3), y: -23 + j(2), r: 9.5 + rng() * 2 },
  ];
  const midBlobs = [
    { x: -3.5 + j(2), y: -18 + j(2), r: 10 + rng() * 1.5 },
    { x: 6 + j(2), y: -12.5 + j(2), r: 7.5 + rng() * 1.5 },
    { x: -8.5 + j(2), y: -11.5 + j(1.5), r: 6.5 + rng() * 1.5 },
    { x: 2.5 + j(2), y: -23 + j(2), r: 6.5 + rng() * 1.5 },
  ];
  const lightBlobs = [
    { x: -4.5 + j(2), y: -22.5 + j(1.5), r: 5 + rng() * 1.2 },
    { x: 2 + j(2), y: -16.5 + j(1.5), r: 4 + rng() * 1 },
    { x: -8 + j(1.5), y: -14.5 + j(1.5), r: 3.2 + rng() * 1 },
  ];
  const sprinkles = sprinkle
    ? Array.from({ length: 3 }, () => ({ x: j(9), y: -16 + j(7), r: 1.7 + rng() * 0.7 }))
    : [];

  const swayDelay = (rng() * -4.5).toFixed(2) + "s";
  const swayDuration = (4.2 + rng() * 2.4).toFixed(2) + "s";

  const petals = actionable
    ? Array.from({ length: 5 }, (_, p) => {
        const ang = (p / 5) * Math.PI * 2 - Math.PI / 2;
        return { x: Math.cos(ang) * 4.6, y: Math.sin(ang) * 4.6, deg: (ang * 180) / Math.PI + 90 };
      })
    : [];

  const tagColors = tagIds
    .map((tid) => tags.find((t) => t.id === tid)?.color)
    .filter((c): c is string => !!c)
    .slice(0, 3);

  return (
    <g>
      <circle cx={0} cy={-14} r={23} fill="transparent" />
      <g className="leaf-sway" style={{ animationDelay: swayDelay, animationDuration: swayDuration }}>
        <g transform={`rotate(${clumpRot}) scale(${clumpScale})`}>
          {/* soft shadow beneath the clump */}
          <ellipse cx={1} cy={-5} rx={13.5} ry={4.5} fill={deep} opacity={0.35} />
          {backBlobs.map((b, i) => (
            <circle key={"b" + i} cx={b.x.toFixed(1)} cy={b.y.toFixed(1)} r={b.r.toFixed(1)} fill={deep} />
          ))}
          {midBlobs.map((b, i) => (
            <circle key={"m" + i} cx={b.x.toFixed(1)} cy={b.y.toFixed(1)} r={b.r.toFixed(1)} fill={mid} />
          ))}
          {lightBlobs.map((b, i) => (
            <circle key={"l" + i} cx={b.x.toFixed(1)} cy={b.y.toFixed(1)} r={b.r.toFixed(1)} fill={light} opacity={0.92} />
          ))}
          {sprinkles.map((s, i) => (
            <circle key={"s" + i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={s.r.toFixed(1)} fill={sprinkle} opacity={0.9} />
          ))}
        </g>
        {actionable && (
          <g transform="translate(0, -29)">
            <circle cx={0} cy={0} r={8} fill="rgba(255,252,244,0.5)" />
            {petals.map((p, i) => (
              <ellipse
                key={i}
                cx={p.x.toFixed(1)}
                cy={p.y.toFixed(1)}
                rx={3}
                ry={4.4}
                fill="var(--blossom)"
                transform={`rotate(${p.deg.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
              />
            ))}
            <circle cx={0} cy={0} r={2.6} fill="var(--gold)" />
          </g>
        )}
      </g>
      {tagColors.map((color, i) => (
        <circle key={color + i} cx={-8 + i * 8} cy={6} r={2.6} fill={color} stroke="var(--cream)" strokeWidth={0.7} />
      ))}
    </g>
  );
}
