import { useState } from "react";
import { useTranslation } from "react-i18next";
import Modal from "../ui/Modal";
import { useAuth } from "../../context/AuthContext";

const DOMAIN = "@cu.edu.ge";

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
    <Modal onClose={closeLogin} labelledBy="login-title" className="max-w-sm">
      {/*a parking sign as the header */}
      <div className="flex items-center gap-4 bg-side px-6 py-5 text-white">
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-[8px] border-2 border-white font-display text-[34px] leading-none font-bold"
        >
          P
        </span>
        <span className="leading-tight">
          <span className="block font-display text-[22px] font-semibold">
            {t("app.name")}
          </span>
          <span className="block text-sm text-white/75">
            {t("app.university")}
          </span>
        </span>
      </div>

      <div className="flex flex-col gap-5 px-6 pt-5 pb-6">
        <div>
          <h2
            id="login-title"
            className="font-display text-[28px] leading-tight font-semibold"
          >
            {t(mode === "login" ? "auth.loginTitle" : "auth.registerTitle")}
          </h2>
          <p className="mt-1 text-muted">{t("auth.hint")}</p>
        </div>

        <div
          role="tablist"
          className="grid grid-cols-2 gap-1 rounded-lg bg-page p-1"
        >
          {["login", "register"].map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => switchMode(m)}
              className={`min-h-10 rounded-md text-[15px] font-medium transition-colors ${
                mode === m
                  ? "bg-surface text-fg shadow-[0_1px_2px_rgb(0_0_0/0.12)]"
                  : "text-muted hover:text-fg"
              }`}
            >
              {t(`auth.${m}`)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col">
            <span className="field-label">{t("auth.email")}</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@cu.edu.ge"
              autoComplete="email"
              className="field"
            />
          </label>
          <label className="flex flex-col">
            <span className="field-label">{t("auth.password")}</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              className="field"
            />
          </label>

          {error && (
            <p role="alert" className="text-sm font-medium text-danger">
              {t(`auth.errors.${error}`)}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn btn-primary mt-1 min-h-12 text-base"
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
            className="min-h-10 rounded-md text-[15px] text-muted hover:text-fg"
          >
            {t("auth.guest")}
          </button>
        </form>
      </div>
    </Modal>
  );
}
