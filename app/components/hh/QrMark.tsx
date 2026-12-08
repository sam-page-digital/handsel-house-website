/**
 * Decorative QR-style mark for the on-screen note. The printed note carries the
 * real QR code to the product page; this one is aria-hidden and not scannable.
 */
export function QrMark({ seed }: { seed: string }) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const n = 21;
  const cells: Array<[number, number]> = [];
  const finder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let on: boolean;
      if (finder(x, y)) {
        const a = x > 13 ? x - 14 : x;
        const b = y > 13 ? y - 14 : y;
        on = a === 0 || a === 6 || b === 0 || b === 6 || (a > 1 && a < 5 && b > 1 && b < 5);
      } else {
        h = (h * 1103515245 + 12345) >>> 0;
        on = Boolean((h >> 16) & 1);
      }
      if (on) cells.push([x, y]);
    }
  }
  return (
    <svg viewBox="0 0 21 21" aria-hidden="true" fill="#1f2a2e" shapeRendering="crispEdges">
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />
      ))}
    </svg>
  );
}
