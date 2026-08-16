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

export function LeafVisual({ id, actionable, tagIds, tags, season }: LeafVisualProps) {
  const rng = seededRand(id + ":leaf");
  const pal = SEASONS[season].leaves;

  const leaves = [0, 1].map((i) => {
    const rot = (i === 0 ? -1 : 1) * (14 + rng() * 14);
    const scale = 0.85 + rng() * 0.3;
    const color = pal[Math.floor(rng() * pal.length)];
    return { rot, scale, color };
  });
  const swayDelay = (rng() * -4.5).toFixed(2) + "s";
  const swayDuration = (3.6 + rng() * 2.2).toFixed(2) + "s";

  const bloomDelay = (rng() * -3).toFixed(2) + "s";
  const petals = actionable
    ? Array.from({ length: 5 }, (_, p) => {
        const ang = (p / 5) * Math.PI * 2;
        return { x: Math.cos(ang) * 6, y: -18 + Math.sin(ang) * 6 };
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
        {leaves.map((leaf, i) => (
          <path
            key={i}
            d="M0,0 C -7,-11 -7,-23 0,-32 C 7,-23 7,-11 0,0 Z"
            fill={leaf.color}
            transform={`rotate(${leaf.rot.toFixed(1)}) scale(${leaf.scale.toFixed(2)})`}
          />
        ))}
      </g>
      {actionable && (
        <g className="leaf-sway" style={{ animationDelay: bloomDelay }}>
          {petals.map((p, i) => (
            <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={4.2} fill="var(--blossom)" />
          ))}
          <circle cx={0} cy={-18} r={3} fill="var(--gold)" />
        </g>
      )}
      {tagColors.map((color, i) => (
        <circle key={color + i} cx={-8 + i * 8} cy={8} r={2.6} fill={color} stroke="var(--cream)" strokeWidth={0.6} />
      ))}
    </g>
  );
}
