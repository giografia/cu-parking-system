import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LuX } from "react-icons/lu";
import { useAuth } from "../../context/AuthContext";

const DOMAIN = "@cu.edu.ge";
const INPUT =
  "w-full rounded-lg border border-line bg-page px-3 py-2 text-fg outline-none transition focus:border-brand";

export default function LoginModal() {
  const { t } = useTranslation();
  const { loginOpen, closeLogin, signIn, signUp } = useAuth();
  const [mode, setMode] = useState("login"); // login | register
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!loginOpen) return null;

  function switchMode(next) {
    setMode(next);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.endsWith(DOMAIN)) return setError("domain");
    if (password.length < 6) return setError("short");

    setBusy(true);
    const err =
      mode === "login"
        ? await signIn(cleanEmail, password)
        : await signUp(cleanEmail, password);
    setBusy(false);

    if (!err) {
      setPassword("");
      setError("");
      closeLogin();
      return;
    }
    if (err.code === "invalid_credentials") setError("invalid");
    else if (err.code === "user_already_exists") setError("exists");
    else setError("generic");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="fade-up w-full max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-xl">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lg font-bold text-fg">
            {t(mode === "login" ? "auth.loginTitle" : "auth.registerTitle")}
          </h2>
          <button
            onClick={closeLogin}
            className="rounded-lg p-1 text-muted hover:bg-soft hover:text-fg"
            aria-label={t("auth.guest")}
          >
            <LuX size={18} />
          </button>
        </div>
        <p className="mb-5 text-sm text-muted">{t("auth.hint")}</p>

        {/* tabs */}
        <div className="mb-4 grid grid-cols-2 gap-1 rounded-lg bg-soft p-1">
          {["login", "register"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              className={`rounded-md py-1.5 text-sm font-medium transition ${
                mode === m
                  ? "bg-surface text-fg shadow-sm"
                  : "text-muted hover:text-fg"
              }`}
            >
              {t(`auth.${m}`)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm text-muted">
            {t("auth.email")}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@cu.edu.ge"
              autoComplete="email"
              className={INPUT}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-muted">
            {t("auth.password")}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              className={INPUT}
            />
          </label>

          {error && (
            <p className="text-sm text-danger">{t(`auth.errors.${error}`)}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-1 rounded-lg bg-brand py-2.5 font-semibold text-on-brand transition hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
          >
            {busy
              ? "…"
              : t(
                  mode === "login" ? "auth.submitLogin" : "auth.submitRegister",
                )}
          </button>
          <button
            type="button"
            onClick={closeLogin}
            className="text-sm text-muted hover:text-fg"
          >
            {t("auth.guest")}
          </button>
        </form>
      </div>
    </div>
  );
}
