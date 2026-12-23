import { useEffect, useRef } from "react";

//backdrop + panel; pass onClose={null} to block closing (e.g. while paying)
export default function Modal({
  onClose,
  labelledBy,
  className = "max-w-md",
  children,
}) {
  const panelRef = useRef(null);

  //move focus into the dialog when it opens
  useEffect(() => {
    const panel = panelRef.current;
    const first =
      panel?.querySelector("input, select") ??
      panel?.querySelector("button:not([data-close]), [href]");
    (first ?? panel)?.focus();
  }, []);

  return (
    <div
      onMouseDown={() => onClose?.()}
      className="fixed backdrop-blur-sm inset-0 z-50 flex items-end justify-center bg-[#0d1117]/55 sm:items-center sm:p-4"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        onMouseDown={(e) => e.stopPropagation()} //clicks inside don't close it
        className={`flex max-h-[92svh] w-full animate-pop flex-col overflow-hidden rounded-t-[14px] border border-line bg-surface text-fg shadow-[0_24px_64px_-16px_rgb(0_0_0/0.45)] outline-none sm:rounded-xl ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

//title row with a close button
export function ModalHeader({ id, title, subtitle, onClose, closeLabel }) {
  return (
    <div className="flex items-start justify-between gap-4 px-6 pt-6">
      <div>
        <h2
          id={id}
          className="font-display text-[28px] leading-tight font-semibold"
        >
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </div>
      {onClose && (
        <button
          type="button"
          data-close
          onClick={onClose}
          aria-label={closeLabel}
          className="-mr-2 flex size-10 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-page hover:text-fg"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      )}
    </div>
  );
}
