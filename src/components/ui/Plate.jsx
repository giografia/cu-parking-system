//a Georgian number plate: white plate, black characters, blue GE strip
const SIZES = {
  sm: "h-6 text-[14px]",
  md: "h-7 text-[16px]",
  lg: "h-9 text-[21px]",
};

export default function Plate({ plate, size = "sm", className = "" }) {
  if (!plate) return <span className="text-muted">—</span>;
  return (
    <span
      className={`inline-flex shrink-0 items-stretch overflow-hidden rounded-[4px] border border-plate-ink/80 bg-plate align-middle text-plate-ink ${SIZES[size]} ${className}`}
    >
      <span
        aria-hidden="true"
        className="flex w-[1.05em] flex-col items-center justify-end bg-[#1f4fa0] pb-[0.12em] text-[0.42em] leading-none font-bold text-white"
      >
        GE
      </span>
      <span className="flex items-center px-[0.4em] font-display leading-none font-semibold tracking-[0.04em] whitespace-nowrap">
        {plate}
      </span>
    </span>
  );
}
