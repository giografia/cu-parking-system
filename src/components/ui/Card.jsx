//a plain panel; `action` sits on the right of the title row
export default function Card({
  title,
  icon,
  action,
  children,
  className = "",
  as: Tag = "section",
}) {
  return (
    <Tag
      className={`flex flex-col gap-4 rounded-[10px] border border-line bg-surface p-5 ${className}`}
    >
      {(title || action) && (
        <div className="flex items-center gap-2.5">
          {icon}
          {title && (
            <h2 className="font-display text-[22px] leading-tight font-semibold">
              {title}
            </h2>
          )}
          {action && <div className="ml-auto">{action}</div>}
        </div>
      )}
      {children}
    </Tag>
  );
}
