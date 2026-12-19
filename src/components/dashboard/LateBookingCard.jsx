import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuCloudRain, LuTimerReset, LuClock, LuTimerOff } from "react-icons/lu";
import Card from "../ui/Card";
import SimBadge from "../ui/SimBadge";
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
      onClick={() => onChange(!on)}
      className="flex items-center gap-2 whitespace-nowrap text-sm text-fg cursor-pointer"
    >
      <Icon className="text-muted" />
      {label}
      <span
        className={`relative h-5 w-9 rounded-full transition-colors ${on ? "bg-brand" : "bg-track"}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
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
  const { activeBookings, log, now, cancelBooking, addLogEntry } = useParking();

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
      .filter((b) => timeToMinutes(b.from) <= nowMin && !arrived(b))
      .map((b) => {
        const minutesLate = nowMin - timeToMinutes(b.from);
        return { ...b, minutesLate, ...noShowRisk(b, minutesLate, rain) };
      })
      .sort((a, b) => b.risk - a.risk);
  }, [activeBookings, log, now, rain]);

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
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-fg">{t("late.title")}</h2>
          <p className="text-sm text-muted">{t("late.hint")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Switch
              on={rain}
              onChange={setRain}
              icon={LuCloudRain}
              label={t("late.rain")}
            />
            <SimBadge label={t("sim.badge")} title={t("late.simRain")} />
          </div>
          <Switch
            on={auto}
            onChange={setAuto}
            icon={LuTimerReset}
            label={t("late.auto")}
          />
        </div>
      </div>

      {late.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{t("late.none")}</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {late.map((b) => {
            const pct = Math.round(b.risk * 100);
            const high = b.risk >= RELEASE_AT;
            return (
              <li
                key={b.id}
                className="flex flex-col gap-3 rounded-xl border border-line bg-soft px-4 py-3"
              >
                <div>
                  <p className="font-semibold text-fg">
                    {b.spaceId} · {b.plate}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-muted">
                    <LuClock /> {b.from}–{b.to} ·{" "}
                    {t("late.minutes", { count: b.minutesLate })}
                  </p>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-muted">
                    <span>{t("late.risk")}</span>
                    <span className="font-semibold text-fg">{pct}%</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-track overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${riskColor(b.risk)}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {high && (
                    <p className="mt-1 text-xs text-danger">
                      {t("late.recommended")}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => release(b, false)}
                  className={`flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold cursor-pointer transition-all active:scale-[0.98] ${
                    high
                      ? "border-danger bg-danger text-white hover:opacity-90"
                      : "border-danger/40 bg-danger/10 text-danger hover:bg-danger hover:text-white"
                  }`}
                >
                  <LuTimerOff />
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
