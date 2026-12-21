import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { LuSend } from "react-icons/lu";
import PageHeader from "../components/layout/PageHeader";
import ChatMessage from "../components/ai/ChatMessage";
import { useParking } from "../context/ParkingContext";
import { useAuth } from "../context/AuthContext";
import { reply } from "../lib/nlp/bot";

const SUGGESTIONS = ["s1", "s2", "s3", "s4", "s5", "s6"];

export default function AiTools() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { spaces, myActiveBookings, setLotId, setSelectedId, openBookings } =
    useParking();
  const { user, openLogin } = useAuth();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  // keep the newest message in view
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  function send(text) {
    const question = text.trim();
    if (!question) return;

    const answer = reply(question, { spaces, user, myActiveBookings });
    setMessages((m) => [
      ...m,
      { id: crypto.randomUUID(), from: "user", text: question },
      { id: crypto.randomUUID(), from: "bot", ...answer },
    ]);
    setInput("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    send(input);
  }

  function handleAction(a) {
    if (a.type === "showSpace") {
      setLotId(a.lotId);
      setSelectedId(a.spaceId);
      navigate("/spaces");
    } else if (a.type === "openBookings") openBookings();
    else if (a.type === "spaces") navigate("/spaces");
    else if (a.type === "tariffs") navigate("/tariffs");
    else if (a.type === "login") openLogin();
  }

  return (
    <>
      <PageHeader title={t("bot.title")} subtitle={t("bot.subtitle")} />

      <section
        aria-label={t("bot.title")}
        className="flex h-[min(72svh,760px)] min-h-[440px] flex-col overflow-hidden rounded-[10px] border border-line bg-surface"
      >
        {/* messages */}
        <div
          aria-live="polite"
          className="flex flex-1 flex-col gap-5 overflow-y-auto p-4 sm:p-6"
        >
          <ChatMessage message={{ from: "bot", text: t("bot.greeting") }} />
          {messages.map((m) => (
            <ChatMessage key={m.id} message={m} onAction={handleAction} />
          ))}
          <div ref={endRef} />
        </div>

        {/* suggestions + input */}
        <div className="flex flex-col gap-3 border-t border-line p-4 sm:px-6">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)]">
            {SUGGESTIONS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => send(t(`bot.suggestions.${k}`))}
                className="min-h-9 shrink-0 rounded-full border border-line px-3.5 text-sm whitespace-nowrap text-fg transition-colors hover:border-brand hover:text-brand"
              >
                {t(`bot.suggestions.${k}`)}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("bot.placeholder")}
              aria-label={t("bot.placeholder")}
              className="field min-h-12 flex-1 bg-page"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="btn btn-primary min-h-12"
            >
              <LuSend aria-hidden="true" />
              <span className="max-sm:sr-only">{t("bot.send")}</span>
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
