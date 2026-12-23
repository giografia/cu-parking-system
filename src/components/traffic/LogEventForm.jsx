import { useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import { useParking } from "../../context/ParkingContext";
import { LOTS } from "../../data/lots";
import { timeToMinutes, formatDuration, formatPrice } from "../../lib/tariff";
import { arrivalNote, isOpenAt, nowTime } from "../../lib/traffic";
import { LuFlaskConical } from "react-icons/lu";
import Plate from "../ui/Plate";
import { formatPlate, isValidPlate } from "../../lib/plates";
import { decide, gateFacts } from "../../lib/rules";
import { suggestSpace } from "../../lib/optimize";
import PlateScanner from "./PlateScanner";
import { predictStay } from "../../lib/stayModel";
import { exitNote, joinBookings } from "../../lib/exitFee";
import SimBadge from "../ui/SimBadge";

//Manually logging a vehicle in simulation, this will be done by a camera that monitors plate numbers on the gate in real life.
const field = "field";
const label = "field-label";

export default function LogEventForm() {
  const { t } = useTranslation();
  const {
    spaces,
    gateBookings: bookings,
    parked,
    addLogEntry,
    endBooking,
    moveBooking,
  } = useParking();

  const [event, setEvent] = useState("entry");
  const [plate, setPlate] = useState("");
  const [spaceId, setSpaceId] = useState("");
  const [carPlate, setCarPlate] = useState("");
  const [time, setTime] = useState(nowTime);
  const [error, setError] = useState("");
  const [decision, setDecision] = useState(null);
  const [receipt, setReceipt] = useState(null); //what the leaving car pays

  const parkedPlates = Object.keys(parked);

  function switchEvent(next) {
    setEvent(next);
    setError("");
    setDecision(null);
    setReceipt(null);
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
      const myBooking = bookings
        .filter((b) => b.plate === cleanPlate && b.to > time)
        .sort((a, b) => a.from.localeCompare(b.from))[0]; //the next one

      //came early or the last driver is overstaying: is the booked space taken?
      const isTaken =
        myBooking &&
        (spaces.find((s) => s.id === myBooking.spaceId)?.status ===
          "occupied" ||
          bookings.some(
            (b) =>
              b.spaceId === myBooking.spaceId &&
              b.plate !== cleanPlate &&
              b.from < myBooking.to &&
              b.to > time,
          ));

      //Machine learning: k-NN predicts how long a walk-in will stay
      const rain = localStorage.getItem("cu-rain") === "1";
      const prediction = myBooking
        ? null
        : predictStay({ plate: cleanPlate, time, rain });

      let chosen = spaceId;
      if (!chosen) {
        if (myBooking && !isTaken) {
          chosen = myBooking.spaceId;
        } else {
          const best = suggestSpace({
            plate: cleanPlate,
            time,
            spaces,
            bookings,
            //a booked car stays until its booking ends
            stay: myBooking
              ? timeToMinutes(myBooking.to) - timeToMinutes(time)
              : prediction.minutes,
          });
          if (!best) return setError(t("traffic.errors.noSpace"));
          chosen = best.space.id;
        }
      }

      //the booking moves to the new space together with the car
      const movedFrom = isTaken && !spaceId ? myBooking.spaceId : null;
      const gateList = movedFrom
        ? bookings.map((b) =>
            b.id === myBooking.id ? { ...b, spaceId: chosen } : b,
          )
        : bookings;
      if (movedFrom) moveBooking(myBooking.id, chosen);

      //Knowledge: the KB decides allow / walk-in / deny
      const result = decide(
        gateFacts({
          plate: cleanPlate,
          spaceId: chosen,
          time,
          bookings: gateList,
        }),
      );
      setDecision({
        ...result,
        plate: cleanPlate,
        space: chosen,
        stay: prediction,
        movedFrom,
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
              : arrivalNote(gateList, chosen, time, cleanPlate),
      });
      setPlate("");
      setSpaceId("");
    } else {
      const car = parked[carPlate];
      if (!car) return setError(t("traffic.errors.car"));
      if (timeToMinutes(time) <= timeToMinutes(car.time))
        return setError(t("traffic.errors.beforeEntry", { time: car.time }));

      //the booking(s) this car came in with (none = walk-in)
      const used = bookings.filter(
        (b) =>
          b.plate === carPlate && b.spaceId === car.spaceId && b.to > car.time,
      );
      const note = exitNote({
        plate: carPlate,
        entry: car.time,
        exit: time,
        booking: joinBookings(used),
      });

      //frees the space (left before the start -> the booking stays)
      used.filter((b) => time >= b.from).forEach((b) => endBooking(b.id, time));
      addLogEntry({
        plate: carPlate,
        spaceId: car.spaceId,
        event: "exit",
        time,
        note,
      });
      setReceipt({ plate: carPlate, note });
      setCarPlate("");
    }

    setError("");
    setTime(nowTime());
  }

  const tab = (id) =>
    `min-h-10 rounded-md text-[15px] font-medium transition-colors ${
      event === id
        ? "bg-surface text-fg shadow-[0_1px_2px_rgb(0_0_0/0.12)]"
        : "text-muted hover:text-fg"
    }`;

  return (
    <Card title={t("traffic.formTitle")}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/*marks this form as a stand-in for the gate camera */}
        <p className="-mt-2 flex items-start gap-2 text-sm text-muted">
          <LuFlaskConical aria-hidden="true" className="mt-0.5 shrink-0" />
          {t("traffic.simNote")}
        </p>

        <div
          role="group"
          className="grid grid-cols-2 gap-1 rounded-lg bg-page p-1"
        >
          <button
            type="button"
            className={tab("entry")}
            aria-pressed={event === "entry"}
            onClick={() => switchEvent("entry")}
          >
            {t("log.entry")}
          </button>
          <button
            type="button"
            className={tab("exit")}
            aria-pressed={event === "exit"}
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
                spellCheck={false}
                className={`${field} font-display text-xl font-semibold tracking-[0.06em] uppercase`}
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
              <p className="text-muted">{t("traffic.noCars")}</p>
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
            role="status"
            className={`rounded-lg border-l-4 p-3.5 text-sm ${
              decision.verdict === "deny"
                ? "border-danger bg-occ-bg text-occ-fg"
                : "border-free-fg bg-free-bg text-free-fg"
            }`}
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Plate plate={decision.plate} />
              <span className="font-semibold">
                {t(`traffic.decision.${decision.verdict}`)}
              </span>
              {decision.verdict !== "deny" && (
                <span className="ml-auto font-display text-2xl leading-none font-semibold">
                  {decision.space}
                </span>
              )}
            </div>
            {decision.movedFrom && (
              <p className="mt-2 font-semibold">
                {t("traffic.moved", {
                  from: decision.movedFrom,
                  to: decision.space,
                })}
              </p>
            )}
            {decision.fired.map((r) => (
              <p key={r.id} className="mt-2">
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

        {receipt && (
          <div
            role="status"
            className={`rounded-lg border-l-4 p-3.5 text-sm ${
              ["overstay", "earlyOverstay"].includes(receipt.note.type)
                ? "border-book-fg bg-book-bg text-book-fg"
                : "border-free-fg bg-free-bg text-free-fg"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Plate plate={receipt.plate} />
              {receipt.note.amount > 0 && <SimBadge />}
            </div>
            <p className="mt-2 font-semibold">
              {t(`traffic.receipt.${receipt.note.type}`, {
                duration: formatDuration(receipt.note.minutes ?? 0, t),
                early: formatDuration(receipt.note.early ?? 0, t),
                over: formatDuration(receipt.note.over ?? 0, t),
                amount: formatPrice(receipt.note.amount ?? 0),
              })}
            </p>
          </div>
        )}

        {error && (
          <p role="alert" className="font-medium text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn btn-primary min-h-12 w-full text-base"
        >
          {event === "entry"
            ? t("traffic.submitEntry")
            : t("traffic.submitExit")}
        </button>
      </form>
    </Card>
  );
}
