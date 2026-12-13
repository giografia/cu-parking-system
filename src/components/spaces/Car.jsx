//car's top POV
export default function Car({ x, y, facingUp }) {
  const cx = x + 11;
  const cy = y + 13;
  const windshield = facingUp
    ? `M${cx + 5} ${cy + 13}h22l-3 9h-16z`
    : `M${cx + 5} ${cy + 49}h22l-3 -9h-16z`;

  return (
    <g>
      <rect
        x={cx}
        y={cy}
        width="32"
        height="62"
        rx="9"
        className="fill-car stroke-occ-fg"
        strokeWidth="1.5"
      />
      <path d={windshield} className="fill-car-glass" />
      <rect
        x={cx + 6}
        y={facingUp ? cy + 44 : cy + 8}
        width="20"
        height="8"
        rx="2"
        className="fill-car-glass"
        opacity="0.7"
      />
    </g>
  );
}
