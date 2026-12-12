export default function Card({ title, icon, children, className = "" }) {
  return (
    <section
      className={`flex flex-col gap-3 rounded-[14px] border border-line bg-surface p-5 transition-colors ${className}`}
    >
      {title && (
        <div className="flex items-center gap-2">
          {icon}
          <h2 className="text-base font-bold">{title}</h2>
        </div>
      )}
      {children}
    </section>
  );
}
