//a car seen from above; the paint colour is picked from the bay number
const PAINT = [
  "#e9ebee",
  "#b9bfc7",
  "#6b737d",
  "#24476f",
  "#8e302b",
  "#3a3f46",
  "#d9d2c3",
];

export default function Car({ x, y, facingUp, seed = 0 }) {
  const cx = x + 11;
  const cy = y + 13;
  const paint = PAINT[seed % PAINT.length];
  //front windscreen is on the aisle side
  const front = facingUp ? cy + 11 : cy + 37;
  const rear = facingUp ? cy + 45 : cy + 8;

  return (
    <g>
      <rect
        x={cx}
        y={cy}
        width="32"
        height="62"
        rx="9"
        fill={paint}
        stroke="rgb(0 0 0 / 0.35)"
        strokeWidth="1"
      />
      {/*windscreen */}
      <path
        d={
          facingUp
            ? `M${cx + 4} ${front}h24l-3 9h-18z`
            : `M${cx + 7} ${front}h18l3 9h-24z`
        }
        className="fill-car-glass"
      />
      {/*roof */}
      <rect
        x={cx + 6}
        y={facingUp ? cy + 22 : cy + 18}
        width="20"
        height="22"
        rx="3"
        fill="rgb(255 255 255 / 0.12)"
      />
      {/*rear window */}
      <rect
        x={cx + 6}
        y={rear}
        width="20"
        height="7"
        rx="2"
        className="fill-car-glass"
        opacity="0.8"
      />
    </g>
  );
}
