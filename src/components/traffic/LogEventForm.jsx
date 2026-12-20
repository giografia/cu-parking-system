import { useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import { useParking } from "../../context/ParkingContext";
import { LOTS } from "../../data/lots";
import { calcFee, timeToMinutes, formatDuration } from "../../lib/tariff";
import { arrivalNote, isOpenAt, nowTime } from "../../lib/traffic";
import SimBadge from "../ui/SimBadge";
import { formatPlate, isValidPlate } from "../../lib/plates";
import { decide, gateFacts } from "../../lib/rules";
import { suggestSpace } from "../../lib/optimize";
import PlateScanner from "./PlateScanner";
import { predictStay } from "../../lib/stayModel";

//Manually logging a vehicle in simulation, this will be done by a camera that monitors plate numbers on the gate in real life.
const field =
  "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-fg outline-none transition focus:border-brand";
const label = "mb-1.5 block text-xs font-bold text-muted";

export default function LogEventForm() {
  const { t } = useTranslation();
  const { spaces, bookings, parked, addLogEntry } = useParking();

  const [event, setEvent] = useState("entry");
  const [plate, setPlate] = useState("");
  const [spaceId, setSpaceId] = useState("");
  const [carPlate, setCarPlate] = useState("");
  const [time, setTime] = useState(nowTime);
  const [error, setError] = useState("");
  const [decision, setDecision] = useState(null);

  const parkedPlates = Object.keys(parked);

  function switchEvent(next) {
    setEvent(next);
    setError("");
    setDecision(null);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!isOpenAt(time)) return setError(t("traffic.errors.closed"));

    if (event === "entry") {
      const cleanPlate = plate; //already formatted while typing
      if (!cleanPlate) return setError(t("traffic.errors.plate"));
      if (!isValidPlate(cleanPlate)) return setError(t("spaces.plateInvalid"));
      if (parked[cleanPlate])
        return setError(t("traffic.errors.alreadyParked"));

      //a car with a booking goes to its booked space;
      //otherwise Optimization picks the best one (like a real gate)
      const myBooking = bookings.find(
        (b) =>
          b.plate === cleanPlate && timeToMinutes(b.to) > timeToMinutes(time),
      );

      //Machine learning: k-NN predicts how long a walk-in will stay
      const rain = localStorage.getItem("cu-rain") === "true";
      const prediction = myBooking
        ? null
        : predictStay({ plate: cleanPlate, time, rain });

      let chosen = spaceId;
      if (!chosen) {
        if (myBooking) {
          chosen = myBooking.spaceId;
        } else {
          const best = suggestSpace({
            plate: cleanPlate,
            time,
            spaces,
            bookings,
            stay: prediction.minutes,
          });
          if (!best) return setError(t("traffic.errors.noSpace"));
          chosen = best.space.id;
        }
      }

      //Knowledge: the KB decides allow / walk-in / deny
      const result = decide(
        gateFacts({ plate: cleanPlate, spaceId: chosen, time, bookings }),
      );
      setDecision({
        ...result,
        plate: cleanPlate,
        space: chosen,
        stay: prediction,
      });
      addLogEntry({
        plate: cleanPlate,
        spaceId: chosen,
        event: "entry",
        time,
        note:
          result.verdict === "deny"
            ? { type: "denied", rule: result.rule }
            : result.verdict === "walkIn"
              ? { type: "walkIn" }
              : arrivalNote(bookings, chosen, time, cleanPlate),
      });
      setPlate("");
      setSpaceId("");
    } else {
      const car = parked[carPlate];
      if (!car) return setError(t("traffic.errors.car"));
      if (timeToMinutes(time) <= timeToMinutes(car.time))
        return setError(t("traffic.errors.beforeEntry", { time: car.time }));

      addLogEntry({
        plate: carPlate,
        spaceId: car.spaceId,
        event: "exit",
        time,
        note: { type: "paid", amount: calcFee(car.time, time) },
      });
      setCarPlate("");
    }

    setError("");
    setTime(nowTime());
  }

  const tab = (id) =>
    `flex-1 rounded-lg py-2 text-sm font-bold transition ${
      event === id ? "bg-brand text-on-brand" : "text-muted hover:text-fg"
    }`;

  return (
    <Card title={t("traffic.formTitle")}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/*marks this form as a stand-in for the gate camera */}
        <div className="flex items-start gap-2 rounded-xl bg-soft p-3">
          <SimBadge />
          <p className="text-xs text-muted">{t("traffic.simNote")}</p>
        </div>

        <div className="flex gap-1 rounded-xl bg-soft p-1">
          <button
            type="button"
            className={tab("entry")}
            onClick={() => switchEvent("entry")}
          >
            {t("log.entry")}
          </button>
          <button
            type="button"
            className={tab("exit")}
            onClick={() => switchEvent("exit")}
          >
            {t("log.exit")}
          </button>
        </div>

        {event === "entry" ? (
          <>
            <PlateScanner onPlate={setPlate} />
            <div>
              <label className={label}>{t("traffic.plate")}</label>
              <input
                value={plate}
                onChange={(e) => setPlate(formatPlate(e.target.value))}
                placeholder="TB-123-AB"
                autoComplete="off"
                className={`${field} uppercase tracking-wide`}
              />
            </div>
            <div>
              <label className={label}>{t("traffic.space")}</label>
              <select
                value={spaceId}
                onChange={(e) => setSpaceId(e.target.value)}
                className={field}
              >
                <option value="">{t("traffic.selectSpace")}</option>
                {LOTS.map((lot) => (
                  <optgroup
                    key={lot.id}
                    label={t("spaces.lot", { id: lot.id })}
                  >
                    {spaces
                      .filter(
                        (s) => s.lotId === lot.id && s.status !== "occupied",
                      )
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.id} ·{" "}
                          {s.mine
                            ? t("spaces.legend.mine")
                            : t(`spaceStatus.${s.status}`)}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </>
        ) : (
          <div>
            <label className={label}>{t("traffic.car")}</label>
            {parkedPlates.length === 0 ? (
              <p className="text-sm text-muted">{t("traffic.noCars")}</p>
            ) : (
              <select
                value={carPlate}
                onChange={(e) => setCarPlate(e.target.value)}
                className={field}
              >
                <option value="">{t("traffic.selectCar")}</option>
                {parkedPlates.map((p) => (
                  <option key={p} value={p}>
                    {p} · {parked[p].spaceId} · {parked[p].time}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        <div>
          <label className={label}>{t("traffic.time")}</label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className={field}
          />
        </div>

        {decision && (
          <div
            className={`rounded-xl p-3 text-xs ${
              decision.verdict === "deny"
                ? "bg-danger/10 text-danger"
                : "bg-free-bg text-free-fg"
            }`}
          >
            <p className="font-bold">
              {decision.plate} · {t(`traffic.decision.${decision.verdict}`)}
              {decision.verdict !== "deny" &&
                ` · ${t("traffic.goTo", { id: decision.space })}`}
            </p>
            {decision.fired.map((r) => (
              <p key={r.id} className="mt-1">
                {t(`rules.${r.id}`)}
              </p>
            ))}
            {decision.stay && decision.verdict === "walkIn" && (
              <p className="mt-1">
                {t("traffic.predictedStay", {
                  duration: formatDuration(decision.stay.minutes, t),
                  count: decision.stay.neighbours.length,
                })}
              </p>
            )}
          </div>
        )}

        {error && <p className="text-sm font-bold text-danger">{error}</p>}

        <button
          type="submit"
          className="w-full rounded-xl bg-brand py-2.5 text-sm font-bold text-on-brand transition hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]"
        >
          {event === "entry"
            ? t("traffic.submitEntry")
            : t("traffic.submitExit")}
        </button>
      </form>
    </Card>
  );
}
