const VARIANTS = {
  free: "bg-free-bg text-free-fg",
  occupied: "bg-occ-bg text-occ-fg",
  booked: "bg-book-bg text-book-fg",
  mine: "bg-soft text-brand-ink",
  vip: "bg-vip-bg text-vip-fg",
  info: "bg-info-bg text-info-fg",
  neutral: "bg-neutral-bg text-neutral-fg",
  accent: "bg-accent text-on-accent",
};

export default function Pill({ variant = "neutral", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[5px] px-2 py-0.5 text-[13px] leading-5 font-semibold whitespace-nowrap ${VARIANTS[variant]}`}
    >
      {children}
    </span>
  );
}
