import { LuBot } from "react-icons/lu";

//small bot avatar next to the assistants messages
function BotAvatar() {
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-[6px] bg-side text-white ring-1 ring-white/30 ring-inset"
    >
      <LuBot size={20} />
    </span>
  );
}

export default function ChatMessage({ message, onAction }) {
  if (message.from === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[min(80%,60ch)] rounded-[12px] rounded-br-[4px] bg-brand px-4 py-2.5 text-[15px] text-on-brand">
          {message.text}
        </p>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <BotAvatar />

      <div className="flex max-w-[min(80%,60ch)] flex-col gap-2.5">
        <p className="rounded-[12px] rounded-tl-[4px] bg-page px-4 py-2.5 text-[15px] text-fg">
          {message.text}
        </p>

        {message.actions?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {message.actions.map((a) => (
              <button
                key={a.type + (a.spaceId ?? "")}
                type="button"
                onClick={() => onAction(a)}
                className="btn btn-quiet min-h-10 px-3 text-sm"
              >
                {a.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
