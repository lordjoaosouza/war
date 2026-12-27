export type Point = readonly [x: number, y: number];
export type Ring = readonly Point[];

export function isInsideRing([x, y]: Point, ring: Ring): boolean {
  let isInside = false;
  let [previousX, previousY] = ring[ring.length - 1];
  for (const [currentX, currentY] of ring) {
    const crossesTheRow = currentY > y !== previousY > y;
    if (crossesTheRow && x < ((previousX - currentX) * (y - currentY)) / (previousY - currentY) + currentX) {
      isInside = !isInside;
    }
    [previousX, previousY] = [currentX, currentY];
  }
  return isInside;
}

export function signedArea(ring: Ring): number {
  let doubledArea = 0;
  let [previousX, previousY] = ring[ring.length - 1];
  for (const [currentX, currentY] of ring) {
    doubledArea += previousX * currentY - currentX * previousY;
    [previousX, previousY] = [currentX, currentY];
  }
  return doubledArea / 2;
}
