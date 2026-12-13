const VARIANTS = {
  free: "bg-free-bg text-free-fg",
  occupied: "bg-occ-bg text-occ-fg",
  booked: "bg-book-bg text-book-fg",
  mine: "bg-brand/15 text-brand",
  vip: "bg-vip-bg text-vip-fg",
  info: "bg-info-bg text-info-fg",
  neutral: "bg-neutral-bg text-neutral-fg",
  accent: "bg-accent text-on-accent",
};

export default function Pill({ variant = "neutral", children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${VARIANTS[variant]}`}
    >
      {children}
    </span>
  );
}
