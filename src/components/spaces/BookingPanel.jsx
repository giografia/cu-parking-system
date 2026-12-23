import { useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import Money from "../ui/Money";
import TimeSelect from "../ui/TimeSelect";
import { LuCheck, LuCrown, LuX } from "react-icons/lu";
import { calcFee, timeToMinutes, TIME_OPTIONS } from "../../lib/tariff";
import { useParking } from "../../context/ParkingContext";
import {
  formatPlate,
  isValidPlate,
  isVipPlate,
  normalizePlate,
} from "../../lib/plates";
import { decide } from "../../lib/rules";

//the plate field is drawn as a number plate; its frame shows the status
const PLATE_FRAME = {
  idle: "border-plate-ink/70 focus-within:ring-3 focus-within:ring-brand/30",
  valid: "border-free-fg ring-2 ring-free-fg/30",
  invalid: "border-danger ring-2 ring-danger/30",
};

export default function BookingPanel({
  selectedId,
  isVip,
  onBook,
  className = "",
}) {
  const { t } = useTranslation();
  const { now, plateHasOverlap, activeBookings } = useParking();
  const [from, setFrom] = useState(null);
  const [to, setTo] = useState(null);
  const [plate, setPlate] = useState("");
  const [touched, setTouched] = useState(false); //left the field or pressed Book

  //times this space is already booked today ("HH:MM" compares correctly as text)
  const taken = activeBookings
    .filter((b) => b.spaceId === selectedId)
    .sort((a, b) => a.from.localeCompare(b.from));

  //the current half-hour still counts (at 17:41 you can pick 17:30)
  const nowMin = timeToMinutes(now);
  const openTimes = TIME_OPTIONS.slice(0, -1).filter(
    (time) => timeToMinutes(time) > nowMin - 30,
  );
  const fromOptions = openTimes.filter(
    (time) => !taken.some((b) => b.from <= time && time < b.to),
  );

  //if the picked time has passed (or nothing picked yet), use the first valid one
  const start = fromOptions.includes(from) ? from : fromOptions[0];
  //the stay has to end before the next booking starts
  const next = taken.find((b) => b.from > start);
  const toOptions = TIME_OPTIONS.filter(
    (time) => time > start && (!next || time <= next.from),
  );
  const end = toOptions.includes(to)
    ? to
    : toOptions[Math.min(3, toOptions.length - 1)]; //default: 2 hours

  const isClosed = fromOptions.length === 0; //nothing left today
  const fee = isClosed || isVip ? 0 : calcFee(start, end);

  const gate = decide({ vipSpace: isVip, vipPlate: isVipPlate(plate) });

  //which error the plate has right now (null = OK)
  const plateError = !isValidPlate(plate)
    ? "spaces.plateInvalid"
    : gate.verdict === "deny"
      ? "spaces.vipDenied"
      : plateHasOverlap(plate, start, end)
        ? "spaces.plateOverlap"
        : null;
  //show the result once the plate is fully typed (9 chars) or the field was left
  const plateStatus =
    plate === "" || (!touched && plate.length < 9)
      ? "idle"
      : plateError
        ? "invalid"
        : "valid";

  function handleClick() {
    setTouched(true); //shows the error if there is one
    if (plateError) return;
    onBook({
      spaceId: selectedId,
      from: start,
      to: end,
      fee,
      plate: normalizePlate(plate),
      vip: isVip,
    });
  }

  return (
    <Card title={t("spaces.bookTitle")} className={className}>
      {!selectedId ? (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed border-line px-6 py-10 text-center">
          {/*an empty bay, waiting for a pick */}
          <svg
            aria-hidden="true"
            viewBox="0 0 64 80"
            className="h-20 w-16 text-muted"
          >
            <path
              d="M4 76V4M60 76V4M4 4h56"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <text
              x="32"
              y="50"
              textAnchor="middle"
              fontSize="30"
              fontWeight="700"
              fill="currentColor"
              className="font-display"
            >
              P
            </text>
          </svg>
          <p className="max-w-[28ch] text-muted">{t("spaces.pickHint")}</p>
        </div>
      ) : isClosed ? (
        <p className="text-muted">
          {/*after 22:30, or booked until closing time */}
          {t(openTimes.length ? "spaces.fullToday" : "spaces.closedToday")}
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="flex items-end justify-between gap-3 border-b border-line pb-4">
            <div>
              <p className="text-[13px] font-semibold text-muted">
                {t("spaces.space")}
              </p>
              <p className="font-display text-[56px] leading-[0.9] font-semibold">
                {selectedId}
              </p>
            </div>
            {isVip && (
              <span className="flex items-center gap-1.5 rounded-[5px] bg-vip-bg px-2 py-1 text-[13px] font-semibold text-vip-fg">
                <LuCrown aria-hidden="true" className="size-4" />
                VIP
              </span>
            )}
          </div>

          {isVip && (
            <p className="-mt-2 text-sm text-vip-fg">{t("spaces.vipNote")}</p>
          )}

          {taken.length > 0 && (
            <p className="-mb-1 text-sm text-book-fg tabular">
              {t("spaces.taken", {
                times: taken.map((b) => `${b.from}–${b.to}`).join(", "),
              })}
            </p>
          )}

          <div className="flex gap-3">
            <TimeSelect
              label={t("spaces.from")}
              value={start}
              options={fromOptions}
              onChange={setFrom}
            />
            <TimeSelect
              label={t("spaces.to")}
              value={end}
              options={toOptions}
              onChange={setTo}
            />
          </div>

          <label className="flex flex-col">
            <span className="field-label">{t("payment.plate")}</span>
            <span
              className={`relative flex h-13 items-stretch overflow-hidden rounded-md border-2 bg-plate text-plate-ink transition-shadow ${PLATE_FRAME[plateStatus]}`}
            >
              <span
                aria-hidden="true"
                className="flex w-7 shrink-0 flex-col items-center justify-end bg-[#1f4fa0] pb-1 text-[10px] leading-none font-bold text-white"
              >
                GE
              </span>
              <input
                value={plate}
                onChange={(e) => setPlate(formatPlate(e.target.value))}
                onBlur={() => setTouched(true)}
                aria-invalid={plateStatus === "invalid"}
                placeholder="AA-123-BB"
                maxLength={9}
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent px-3 font-display text-[26px] font-semibold tracking-[0.08em] uppercase outline-none placeholder:text-plate-ink/30"
              />
              {plateStatus === "valid" && (
                <LuCheck
                  aria-hidden="true"
                  className="pointer-events-none my-auto mr-3 size-5 shrink-0 text-[#17683f]"
                />
              )}
              {plateStatus === "invalid" && (
                <LuX
                  aria-hidden="true"
                  className="pointer-events-none my-auto mr-3 size-5 shrink-0 text-[#b42318]"
                />
              )}
            </span>
            {plateStatus === "invalid" && (
              <span
                role="alert"
                className="mt-1.5 text-sm font-medium text-danger"
              >
                {t(plateError)}
              </span>
            )}
          </label>

          <div className="flex items-baseline justify-between border-t border-line pt-4">
            <span className="font-semibold text-muted">{t("spaces.fee")}</span>
            <span className="font-display text-[34px] leading-none font-semibold tabular">
              {isVip ? t("spaces.vipFree") : <Money amount={fee} />}
            </span>
          </div>

          <button
            onClick={handleClick}
            disabled={plate === "" || (!isVip && fee === 0)}
            className="btn btn-primary min-h-12 text-base"
          >
            {isVip ? t("spaces.vipBook") : t("spaces.book")}
          </button>

          <p className="-mt-2 text-sm text-muted">{t("spaces.simNote")}</p>
        </div>
      )}
    </Card>
  );
}
