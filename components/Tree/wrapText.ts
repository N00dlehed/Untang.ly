let ctx: CanvasRenderingContext2D | null = null;

export function wrapText(text: string, maxWidth: number, font: string): string[] {
  if (typeof document === "undefined") return [text];
  if (!ctx) ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return [text];
  ctx.font = font;
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (cur && ctx.measureText(test).width > maxWidth) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
