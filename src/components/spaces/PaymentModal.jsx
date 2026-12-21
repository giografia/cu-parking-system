import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuX, LuLoaderCircle, LuCheck, LuFlaskConical } from "react-icons/lu";
import Modal, { ModalHeader } from "../ui/Modal";
import Plate from "../ui/Plate";
import Money from "../ui/Money";
import { formatPrice } from "../../lib/tariff";

//border color depends on the field's status
function inputClass(status) {
  const border =
    status === "valid"
      ? "border-free-fg!"
      : status === "invalid"
        ? "border-danger!"
        : "";
  return `field pr-9 ${border}`;
}

//label + input + icon inside + error note under it
function Field({ label, status, error, className = "", children }) {
  return (
    <label className={`flex flex-col ${className}`}>
      <span className="field-label">{label}</span>
      <span className="relative">
        {children}
        {status === "valid" && (
          <LuCheck className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-free-fg" />
        )}
        {status === "invalid" && (
          <LuX className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-danger" />
        )}
      </span>
      {status === "invalid" && (
        <span className="mt-1.5 text-sm font-medium text-danger">{error}</span>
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

  //error key per field (null = OK)
  const errors = {
    name: name.trim().length < 2 ? "name" : null,
    card: digits(card).length !== 16 ? "card" : null,
    expiry: expiryError(expiry),
    cvc: cvc.length !== 3 ? "cvc" : null,
  };
  const isValid = Object.values(errors).every((e) => e === null);

  //is the field "finished" being typed?
  const complete = {
    name: false,
    card: digits(card).length === 16,
    expiry: expiry.length === 5,
    cvc: cvc.length === 3,
  };

  function touch(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  //demo helper: fills a valid fake card so the defence goes faster
  function fillTestCard() {
    const nextYear = String((new Date().getFullYear() + 1) % 100).padStart(
      2,
      "0",
    );
    setName("Test User");
    setCard("4242 4242 4242 4242");
    setExpiry(`12/${nextYear}`);
    setCvc("123");
    setTouched({ name: true }); //so the name field shows its green check too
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
      onConfirm(booking); //plate already comes from BookingPanel
      setStep("success");
    }, 1500);
  }

  const blocked = step === "processing";

  return (
    <Modal onClose={blocked ? null : onClose} labelledBy="pay-title">
      {step === "form" && (
        <form onSubmit={handleSubmit} className="flex flex-col overflow-y-auto">
          <ModalHeader
            id="pay-title"
            title={t("payment.title")}
            onClose={onClose}
            closeLabel={t("payment.close")}
          />

          <div className="flex flex-col gap-4 px-6 pt-5 pb-6">
            {/*booking summary, like a parking ticket */}
            <div className="flex items-center gap-4 rounded-lg bg-page p-4">
              <span className="font-display text-[44px] leading-none font-semibold">
                {booking.spaceId}
              </span>
              <span className="flex min-w-0 flex-col gap-1.5">
                <span className="font-medium tabular">
                  {booking.from}–{booking.to}
                </span>
                <Plate plate={booking.plate} />
              </span>
              <Money
                amount={booking.fee}
                className="ml-auto font-display text-[28px] leading-none font-semibold"
              />
            </div>

            <div className="flex items-start gap-2.5 rounded-lg border border-dashed border-book-fg/40 px-3 py-2.5 text-sm text-book-fg">
              <LuFlaskConical aria-hidden="true" className="mt-0.5 shrink-0" />
              <p>
                {t("payment.simNote")}{" "}
                <button
                  type="button"
                  onClick={fillTestCard}
                  className="font-semibold underline underline-offset-2"
                >
                  {t("payment.fillTest")}
                </button>
              </p>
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
              className="btn btn-primary mt-1 min-h-12 text-base"
            >
              {t("payment.pay", { amount: formatPrice(booking.fee) })}
            </button>
          </div>
        </form>
      )}

      {step === "processing" && (
        <div
          role="status"
          className="flex flex-col items-center gap-3 px-6 py-16"
        >
          <LuLoaderCircle
            aria-hidden="true"
            className="size-9 animate-spin text-brand"
          />
          <p className="font-semibold">{t("payment.processing")}</p>
        </div>
      )}

      {step === "success" && (
        <div className="flex flex-col items-center gap-3 px-6 pt-10 pb-6 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-free-bg text-free-fg">
            <LuCheck aria-hidden="true" className="size-8" />
          </span>
          <h2
            id="pay-title"
            className="font-display text-[28px] leading-tight font-semibold"
          >
            {t("payment.success")}
          </h2>
          <p className="text-muted">
            {t("payment.successText", {
              id: booking.spaceId,
              from: booking.from,
              to: booking.to,
            })}
          </p>
          <button onClick={onClose} className="btn btn-primary mt-3 w-full">
            {t("payment.done")}
          </button>
        </div>
      )}
    </Modal>
  );
}
