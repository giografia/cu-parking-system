import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuCloudRain, LuTimerReset, LuClock, LuTimerOff } from "react-icons/lu";
import Card from "../ui/Card";
import SimBadge from "../ui/SimBadge";
import Plate from "../ui/Plate";
import { useParking } from "../../context/ParkingContext";
import { nowTime } from "../../lib/traffic";
import { timeToMinutes } from "../../lib/tariff";
import { normalizePlate } from "../../lib/plates";
import { noShowRisk, RELEASE_AT } from "../../lib/uncertainty";

const GRACE = 60; //an entry up to 60 min before the start counts as "arrived"

function Switch({ on, onChange, icon: Icon, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex min-h-11 items-center gap-2 rounded-md text-[15px] whitespace-nowrap text-fg"
    >
      <Icon aria-hidden="true" className="text-muted" />
      {label}
      <span
        className={`relative h-6 w-10 rounded-full transition-colors ${on ? "bg-brand" : "bg-track"}`}
      >
        <span
          className={`absolute top-1 left-1 size-4 rounded-full bg-white shadow-sm transition-transform ${
            on ? "translate-x-4" : ""
          }`}
        />
      </span>
    </button>
  );
}

function riskColor(risk) {
  if (risk >= RELEASE_AT) return "bg-danger";
  if (risk >= 0.5) return "bg-book-fg";
  return "bg-free-fg";
}

export default function LateBookingsCard() {
  const { t } = useTranslation();
  const { activeBookings, log, now, parked, cancelBooking, addLogEntry } =
    useParking();

  const [rain, setRain] = useState(
    () => localStorage.getItem("cu-rain") === "1",
  );
  const [auto, setAuto] = useState(
    () => localStorage.getItem("cu-auto-release") === "1",
  );
  const released = useRef(new Set()); //stops double releases before state updates

  useEffect(() => localStorage.setItem("cu-rain", rain ? "1" : "0"), [rain]);
  useEffect(
    () => localStorage.setItem("cu-auto-release", auto ? "1" : "0"),
    [auto],
  );

  // started, but no gate entry for this plate yet
  // (a car that came hours early is still parked, so it isn't late)
  const late = useMemo(() => {
    const nowMin = timeToMinutes(nowTime());
    const arrived = (b) =>
      log.some(
        (r) =>
          r.event === "entry" &&
          r.note?.type !== "denied" &&
          normalizePlate(r.plate) === normalizePlate(b.plate) &&
          timeToMinutes(r.time) >= timeToMinutes(b.from) - GRACE,
      );

    return activeBookings
      .filter(
        (b) =>
          timeToMinutes(b.from) <= nowMin && !arrived(b) && !parked[b.plate],
      )
      .map((b) => {
        const minutesLate = nowMin - timeToMinutes(b.from);
        return { ...b, minutesLate, ...noShowRisk(b, minutesLate, rain) };
      })
      .sort((a, b) => b.risk - a.risk);
  }, [activeBookings, log, now, parked, rain]);

  // cancels the booking and writes a "released" row to the traffic log
  const release = useCallback(
    (b, isAuto) => {
      released.current.add(b.id);
      cancelBooking(b.id);
      addLogEntry({
        plate: b.plate,
        spaceId: b.spaceId,
        event: "released",
        time: nowTime(),
        note: {
          type: "released",
          auto: isAuto,
          risk: Math.round(b.risk * 100),
        },
      });
    },
    [cancelBooking, addLogEntry],
  );

  // real life mode: release by itself above the threshold
  useEffect(() => {
    if (!auto) return;
    late
      .filter((b) => b.risk >= RELEASE_AT && !released.current.has(b.id))
      .forEach((b) => release(b, true));
  }, [auto, late, release]);

  return (
    <Card
      title={t("late.title")}
      action={
        <span className="text-sm text-muted tabular">
          {t("late.count", { count: late.length })}
        </span>
      }
    >
      <p className="-mt-2 text-sm text-muted">{t("late.hint")}</p>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-y border-line py-1">
        <div className="flex items-center gap-2">
          <Switch
            on={rain}
            onChange={setRain}
            icon={LuCloudRain}
            label={t("late.rain")}
          />
          <SimBadge title={t("late.simRain")} />
        </div>
        <Switch
          on={auto}
          onChange={setAuto}
          icon={LuTimerReset}
          label={t("late.auto")}
        />
      </div>

      {late.length === 0 ? (
        <p className="text-muted">{t("late.none")}</p>
      ) : (
        <ul className="-my-1 flex flex-col">
          {late.map((b) => {
            const pct = Math.round(b.risk * 100);
            const high = b.risk >= RELEASE_AT;
            return (
              <li
                key={b.id}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 border-b border-line py-3.5 last:border-b-0 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,11rem)_auto]"
              >
                <span className="font-display text-[30px] leading-none font-semibold">
                  {b.spaceId}
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <Plate plate={b.plate} />
                  <p className="flex items-center gap-1.5 text-sm text-muted tabular">
                    <LuClock aria-hidden="true" className="shrink-0" />
                    {b.from}–{b.to},{" "}
                    {t("late.minutes", { count: b.minutesLate })}
                  </p>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">{t("late.risk")}</span>
                    <span
                      className={`font-semibold tabular ${high ? "text-danger" : "text-fg"}`}
                    >
                      {pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-track">
                    <div
                      className={`h-full rounded-full transition-[width] duration-500 ${riskColor(b.risk)}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {high && (
                    <p className="mt-1 text-[13px] font-medium text-danger">
                      {t("late.recommended")}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => release(b, false)}
                  className={`btn col-span-2 sm:col-span-1 ${
                    high
                      ? "bg-danger text-white hover:opacity-90"
                      : "border border-line text-danger hover:border-danger"
                  }`}
                >
                  <LuTimerOff aria-hidden="true" />
                  {t("late.release")}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
