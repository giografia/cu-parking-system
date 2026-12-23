//big display prices: Barlow has no lari sign, so the fallback glyph is set smaller
export default function Money({ amount, className = "" }) {
  return (
    <span className={`tabular whitespace-nowrap ${className}`}>
      {amount.toFixed(2)}
      <span className="ml-[0.12em] font-sans text-[0.6em] font-medium">₾</span>
    </span>
  );
}
