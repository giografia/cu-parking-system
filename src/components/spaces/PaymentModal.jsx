import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuX, LuLoader, LuCheck } from "react-icons/lu";
import { formatPrice } from "../../lib/tariff";

const labelClass = "flex flex-col gap-1 text-xs font-semibold text-muted";

//border color depends on the field's status
function inputClass(status) {
  const border =
    status === "valid"
      ? "border-free-fg"
      : status === "invalid"
        ? "border-red-500"
        : "border-line focus:border-brand";
  return `h-11 w-full rounded-[10px] border bg-page pl-3 pr-9 text-sm text-fg outline-none transition-colors ${border}`;
}

//label + input + icon inside + error note under it
function Field({ label, status, error, className = "", children }) {
  return (
    <label className={`${labelClass} ${className}`}>
      {label}
      <span className="relative">
        {children}
        {status === "valid" && (
          <LuCheck className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-free-fg" />
        )}
        {status === "invalid" && (
          <LuX className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-red-500" />
        )}
      </span>
      {status === "invalid" && (
        <span className="text-xs font-medium text-red-500">{error}</span>
      )}
    </label>
  );
}

//small helpers for formatting while typing
const digits = (v) => v.replace(/\D/g, "");

function formatCard(v) {
  //"4242424242424242" turns into "4242 4242 4242 4242"
  return digits(v)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(v) {
  //"1228" turns into "12/28"
  const d = digits(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

//Georgian plate format: AA-123-BB
const PLATE_RE = /^[A-Z]{2}-\d{3}-[A-Z]{2}$/;

function formatPlate(v) {
  //"tb482ks" turns into "TB-482-KS"
  const raw = v
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 7);
  return [raw.slice(0, 2), raw.slice(2, 5), raw.slice(5)]
    .filter(Boolean)
    .join("-");
}

//returns which error happened, or null if OK
function expiryError(v) {
  const [mm, yy] = v.split("/");
  if (!mm || yy?.length !== 2) return "expiryFormat";
  const month = Number(mm);
  if (month < 1 || month > 12) return "expiryMonth";
  const now = new Date();
  const year = 2000 + Number(yy);
  const notPast =
    year > now.getFullYear() ||
    (year === now.getFullYear() && month >= now.getMonth() + 1);
  return notPast ? null : "expiryPast";
}

export default function PaymentModal({ booking, onConfirm, onClose }) {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [touched, setTouched] = useState({});
  const [step, setStep] = useState("form"); //form | processing | success
  const [plate, setPlate] = useState("");

  //error key per field (null = OK)
  const errors = {
    plate: PLATE_RE.test(plate) ? null : "plate",
    name: name.trim().length < 2 ? "name" : null,
    card: digits(card).length !== 16 ? "card" : null,
    expiry: expiryError(expiry),
    cvc: cvc.length !== 3 ? "cvc" : null,
  };
  const isValid = Object.values(errors).every((e) => e === null);

  //is the field "finished" being typed?
  const complete = {
    plate: plate.length === 9,
    name: false,
    card: digits(card).length === 16,
    expiry: expiry.length === 5,
    cvc: cvc.length === 3,
  };

  function touch(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function statusOf(field) {
    if (!touched[field] && !complete[field]) return "idle";
    return errors[field] ? "invalid" : "valid";
  }

  function errorText(field) {
    return errors[field] ? t(`payment.errors.${errors[field]}`) : "";
  }

  //Esc closes the popup (but not while "paying")
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape" && step !== "processing") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, onClose]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!isValid) return;
    setStep("processing");
    //fake bank delay
    setTimeout(() => {
      onConfirm({ ...booking, plate });
      setStep("success");
    }, 1500);
  }

  return (
    //dark backdrop — clicking it closes
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => step !== "processing" && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pay-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 text-fg shadow-xl"
      >
        {step === "form" && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 id="pay-title" className="text-lg font-bold">
                {t("payment.title")}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={t("payment.close")}
                className="rounded-lg p-1.5 text-muted transition-colors hover:bg-soft hover:text-fg"
              >
                <LuX className="size-5" />
              </button>
            </div>

            <p className="rounded-[10px] bg-book-bg px-3 py-2 text-xs font-semibold text-book-fg">
              {t("payment.simNote")}
            </p>

            <Field
              label={t("payment.plate")}
              status={statusOf("plate")}
              error={errorText("plate")}
            >
              <input
                value={plate}
                onChange={(e) => setPlate(formatPlate(e.target.value))}
                onBlur={() => touch("plate")}
                aria-invalid={statusOf("plate") === "invalid"}
                placeholder="AA-123-BB"
                autoComplete="off"
                className={`${inputClass(statusOf("plate"))} font-bold tracking-wide`}
              />
            </Field>

            {/*booking summary */}
            <div className="flex items-center justify-between rounded-[10px] bg-soft p-3 text-sm">
              <span>
                <b className="text-base">{booking.spaceId}</b>{" "}
                <span className="text-muted">
                  · {booking.from} – {booking.to}
                </span>
              </span>
              <b className="text-base">{formatPrice(booking.fee)}</b>
            </div>

            <Field
              label={t("payment.name")}
              status={statusOf("name")}
              error={errorText("name")}
            >
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => touch("name")}
                aria-invalid={statusOf("name") === "invalid"}
                autoComplete="off"
                className={inputClass(statusOf("name"))}
              />
            </Field>

            <Field
              label={t("payment.card")}
              status={statusOf("card")}
              error={errorText("card")}
            >
              <input
                value={card}
                onChange={(e) => setCard(formatCard(e.target.value))}
                onBlur={() => touch("card")}
                aria-invalid={statusOf("card") === "invalid"}
                inputMode="numeric"
                placeholder="0000 0000 0000 0000"
                autoComplete="off"
                className={inputClass(statusOf("card"))}
              />
            </Field>

            <div className="flex items-start gap-3">
              <Field
                label={t("payment.expiry")}
                status={statusOf("expiry")}
                error={errorText("expiry")}
                className="flex-1"
              >
                <input
                  value={expiry}
                  onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                  onBlur={() => touch("expiry")}
                  aria-invalid={statusOf("expiry") === "invalid"}
                  inputMode="numeric"
                  placeholder="MM/YY"
                  autoComplete="off"
                  className={inputClass(statusOf("expiry"))}
                />
              </Field>

              <Field
                label="CVC"
                status={statusOf("cvc")}
                error={errorText("cvc")}
                className="flex-1"
              >
                <input
                  value={cvc}
                  onChange={(e) => setCvc(digits(e.target.value).slice(0, 3))}
                  onBlur={() => touch("cvc")}
                  aria-invalid={statusOf("cvc") === "invalid"}
                  inputMode="numeric"
                  placeholder="123"
                  autoComplete="off"
                  className={inputClass(statusOf("cvc"))}
                />
              </Field>
            </div>

            <button
              type="submit"
              disabled={!isValid}
              className="min-h-12 rounded-[10px] bg-brand text-[15px] font-bold text-on-brand transition duration-200 ease-out
                enabled:hover:-translate-y-0.5 enabled:hover:shadow-lg enabled:hover:shadow-brand/30
                enabled:active:translate-y-0 enabled:active:scale-[0.98]
                disabled:cursor-not-allowed disabled:opacity-50"
            >
              {t("payment.pay", { amount: formatPrice(booking.fee) })}
            </button>
          </form>
        )}

        {step === "processing" && (
          <div className="flex flex-col items-center gap-3 py-10">
            <LuLoader className="size-9 animate-spin text-brand" />
            <p className="font-semibold">{t("payment.processing")}</p>
          </div>
        )}

        {step === "success" && (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-free-bg text-free-fg">
              <LuCheck className="size-8" />
            </span>
            <h2 id="pay-title" className="text-lg font-bold">
              {t("payment.success")}
            </h2>
            <p className="text-sm text-muted">
              {t("payment.successText", {
                id: booking.spaceId,
                from: booking.from,
                to: booking.to,
              })}
            </p>
            <button
              onClick={onClose}
              className="mt-2 min-h-11 w-full rounded-[10px] bg-brand font-bold text-on-brand transition-opacity hover:opacity-90"
            >
              {t("payment.done")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
