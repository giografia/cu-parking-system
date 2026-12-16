//sizes in SVG units, shared by the map drawing and the A* graph
export const W = 54; //bay width
export const H = 88; //bay depth
export const AISLE = 70; //driving aisle height
export const CURB = 26; //strip between two aisles
export const PAD = 30; //edge of the asphalt
export const ENTRY = 44; //lane on the left(entrance + link between aisles)

//figure out where each aisle and row goes, top to bottom
export function lotLayout(lot, spaces) {
  const x0 = PAD + ENTRY;
  const width = x0 + Math.max(...lot.pairs.flat()) * W + PAD;

  const aisles = [];
  let y = PAD;
  let next = 0;

  for (const pair of lot.pairs) {
    const top = y;
    const aisleY = top + H;
    const rows = [];

    pair.forEach((count, r) => {
      rows.push({
        y: r === 0 ? top : aisleY + AISLE,
        opensDown: r === 0, //top row opens down into the aisle
        spaces: spaces.slice(next, next + count),
      });
      next += count;
    });

    aisles.push({ top, aisleY, rows });
    y = aisleY + AISLE + (pair.length === 2 ? H : 0) + CURB;
  }

  const height = y - CURB + PAD;
  return { x0, width, height, aisles };
}
