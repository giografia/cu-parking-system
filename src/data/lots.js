//parking lot shape
//[x, y] - x spaces above aisle, y below

//FAKE DATA, PLACEHOLDERS
export const LOTS = [
  {
    id: "A",
    pairs: [
      [10, 10],
      [10, 10],
    ],
  },
  {
    id: "B",
    pairs: [
      [8, 8],
      [7, 7],
    ],
  },
  { id: "C", pairs: [[12, 12]] },
];

export const lotSize = (lot) => lot.pairs.flat().reduce((sum, n) => sum + n, 0);
