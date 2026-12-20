import { LuArrowRight, LuBot } from "react-icons/lu";

export default function ChatMessage({ message, onAction }) {
  if (message.from === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[80%] rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-sm text-on-brand">
          {message.text}
        </p>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-soft text-brand">
        <LuBot />
      </span>

      <div className="flex max-w-[80%] flex-col gap-2">
        <p className="rounded-2xl rounded-tl-md border border-line bg-surface px-4 py-2.5 text-sm text-fg">
          {message.text}
        </p>

        {message.actions?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {message.actions.map((a) => (
              <button
                key={a.type + (a.spaceId ?? "")}
                type="button"
                onClick={() => onAction(a)}
                className="group inline-flex items-center gap-1.5 rounded-lg border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-medium text-fg transition hover:bg-accent/20"
              >
                {a.label}
                <LuArrowRight className="text-accent transition group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
