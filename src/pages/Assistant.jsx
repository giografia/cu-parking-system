import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { LuSend } from "react-icons/lu";
import PageHeader from "../components/layout/PageHeader";
import Card from "../components/ui/Card";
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
    <div className="flex flex-col gap-4">
      <PageHeader title={t("bot.title")} subtitle={t("bot.subtitle")} />

      <Card className="flex h-[70vh] flex-col p-0">
        {/* messages */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 sm:p-5">
          <ChatMessage message={{ from: "bot", text: t("bot.greeting") }} />
          {messages.map((m) => (
            <ChatMessage key={m.id} message={m} onAction={handleAction} />
          ))}
          <div ref={endRef} />
        </div>

        {/* suggestions + input */}
        <div className="flex flex-col gap-3 border-t border-line p-4 sm:p-5">
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => send(t(`bot.suggestions.${k}`))}
                className="rounded-full border border-line bg-soft px-3 py-1 text-xs text-fg transition hover:border-brand hover:text-brand"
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
              className="min-w-0 flex-1 rounded-xl border border-line bg-page px-4 py-2.5 text-sm text-fg outline-none transition placeholder:text-muted focus:border-brand"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-on-brand transition hover:brightness-110 active:scale-95 disabled:opacity-50"
            >
              <LuSend />
              <span className="hidden sm:inline">{t("bot.send")}</span>
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
}
