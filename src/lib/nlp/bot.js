import i18n from "../../i18n";
import { EXAMPLES } from "../../data/intents";
import { FAQ } from "../../data/faq";
import { LOTS } from "../../data/lots";
import { OPEN_HOUR, CLOSE_HOUR } from "../../data/tariffs";
import { detectLang } from "./text";
import { trainNaiveBayes, classify } from "./naiveBayes";
import { buildFaqIndex, searchFaq } from "./faq";
import { extractEntities } from "./entities";
import { calcFee, formatPrice, timeToMinutes, formatDuration } from "../tariff";
import { nowTime, isOpenAt } from "../traffic";
import { nearestFreeSpace } from "../lotGraph";
import { isVipPlate } from "../plates";

// Trained once when the module loads
const MODEL = trainNaiveBayes(EXAMPLES);
const FAQ_INDEX = buildFaqIndex(FAQ);

const MIN_CONFIDENCE = 0.6; // Naive Bayes must be this sure…
const MIN_COVERAGE = 0.5; // …and know at least half of the messages n-grams
const FAQ_MIN = 0.2; // FAQ fallback threshold (cosine)
const FAQ_STRONG = 0.45; // FAQ match this strong always wins
const EVENING = "18:00"; // day -> evening tariff (matches data/tariffs.js)

const hh = (h) => `${String(h).padStart(2, "0")}:00`;

function addMinutes(time, minutes) {
  const total = timeToMinutes(time) + minutes;
  const h = String(Math.floor(total / 60)).padStart(2, "0");
  const m = String(total % 60).padStart(2, "0");
  return `${h}:${m}`;
}

// Action buttons under a reply (labels in the reply's language)
const act = {
  showSpace: (t, spaceId, lotId) => ({
    type: "showSpace",
    spaceId,
    lotId,
    label: t("bot.actions.showOnMap", { id: spaceId }),
  }),
  openBookings: (t) => ({
    type: "openBookings",
    label: t("bot.actions.openBookings"),
  }),
  spaces: (t) => ({ type: "spaces", label: t("bot.actions.spaces") }),
  tariffs: (t) => ({ type: "tariffs", label: t("bot.actions.tariffs") }),
  login: (t) => ({ type: "login", label: t("bot.actions.login") }),
};

// One handler per intent: (entities, ctx, t) -> { text, actions }
const HANDLERS = {
  greeting: (ent, ctx, t) => ({ text: t("bot.greeting") }),
  thanks: (ent, ctx, t) => ({ text: t("bot.thanks") }),

  freeSpaces(ent, { spaces }, t) {
    if (ent.spaceId) {
      const space = spaces.find((s) => s.id === ent.spaceId);
      return {
        text: t("bot.space", {
          id: space.id,
          status: t(`spaceStatus.${space.status}`),
        }),
        actions: [act.showSpace(t, space.id, space.lotId)],
      };
    }

    const lots = ent.lot ? LOTS.filter((l) => l.id === ent.lot) : LOTS;
    const counts = lots.map((lot) => ({
      lot,
      free: spaces.filter((s) => s.lotId === lot.id && s.status === "free")
        .length,
    }));
    const best = counts.reduce((a, b) => (b.free > a.free ? b : a));

    if (!best.free) {
      return {
        text: t(ent.lot ? "bot.lotFull" : "bot.allFull", { lot: ent.lot }),
      };
    }

    const near = nearestFreeSpace(
      best.lot,
      spaces.filter((s) => s.lotId === best.lot.id),
    );
    const list = counts
      .map((c) => t("bot.lotCount", { lot: c.lot.id, count: c.free }))
      .join(", ");

    return {
      text: t(ent.lot ? "bot.lotFree" : "bot.allFree", {
        list,
        count: best.free,
        lot: best.lot.id,
        id: near?.spaceId,
      }),
      actions: near ? [act.showSpace(t, near.spaceId, best.lot.id)] : [],
    };
  },

  priceNow(ent, ctx, t) {
    const now = nowTime();
    const day = formatPrice(calcFee("08:00", "09:00"));
    const evening = formatPrice(calcFee("18:00", "19:00"));

    if (!isOpenAt(now)) {
      return {
        text: t("bot.priceClosed", { day, evening }),
        actions: [act.tariffs(t)],
      };
    }
    const isDay = timeToMinutes(now) < timeToMinutes(EVENING);
    return {
      text: t("bot.priceNow", { now: isDay ? day : evening, day, evening }),
      actions: [act.tariffs(t)],
    };
  },

  fee(ent, ctx, t) {
    let { from, to } = ent;
    if (!from && (to || ent.duration)) from = nowTime(); // "until 18:00" / "for 3 hours" = from now
    if (from && !to && ent.duration) to = addMinutes(from, ent.duration);

    if (!from || !to) return { text: t("bot.feeAsk") };

    const start = timeToMinutes(from);
    const end = timeToMinutes(to);
    if (end <= start) return { text: t("bot.feeInvalid") };
    if (start < OPEN_HOUR * 60 || end > CLOSE_HOUR * 60) {
      return {
        text: t("bot.feeClosed", {
          open: hh(OPEN_HOUR),
          close: hh(CLOSE_HOUR),
        }),
      };
    }

    return {
      text: t("bot.fee", {
        from,
        to,
        duration: formatDuration(end - start, t),
        fee: formatPrice(calcFee(from, to)),
      }),
      actions: [act.tariffs(t)],
    };
  },

  hours(ent, ctx, t) {
    const status = isOpenAt(nowTime()) ? t("bot.openNow") : t("bot.closedNow");
    return {
      text: `${t("bot.hours", { open: hh(OPEN_HOUR), close: hh(CLOSE_HOUR) })} ${status}`,
    };
  },

  howToBook(ent, { user }, t) {
    return user
      ? { text: t("bot.book"), actions: [act.spaces(t)] }
      : { text: t("bot.bookGuest"), actions: [act.login(t)] };
  },

  vip(ent, ctx, t) {
    if (!ent.plate) return { text: t("bot.vipInfo") };
    return {
      text: t(isVipPlate(ent.plate) ? "bot.vipYes" : "bot.vipNo", {
        plate: ent.plate,
      }),
    };
  },

  myBookings(ent, { user, myActiveBookings }, t) {
    if (!user) return { text: t("bot.myGuest"), actions: [act.login(t)] };
    if (!myActiveBookings.length)
      return { text: t("bot.myNone"), actions: [act.spaces(t)] };

    const list = [...myActiveBookings]
      .sort((a, b) => a.from.localeCompare(b.from))
      .map((b) => `${b.spaceId} · ${b.from}–${b.to}`)
      .join(", ");
    return {
      text: t("bot.myList", { count: myActiveBookings.length, list }),
      actions: [act.openBookings(t)],
    };
  },
};

// ctx = { spaces, user, myActiveBookings } from the page
// { lang, text, actions, nlp } — nlp is what the grey line under the reply shows
export function reply(message, ctx) {
  const lang = detectLang(message);
  const t = i18n.getFixedT(lang);

  const nb = classify(MODEL, message);
  const entities = extractEntities(message);
  const faq = searchFaq(FAQ_INDEX, message);

  let intent = nb.intent;
  if (intent === "priceNow" && (entities.to || entities.duration))
    intent = "fee";

  const sure =
    intent && nb.confidence >= MIN_CONFIDENCE && nb.coverage >= MIN_COVERAGE;
  const useFaq =
    faq.faq && (faq.score >= FAQ_STRONG || (!sure && faq.score >= FAQ_MIN));

  let answer;
  let nlp;

  if (useFaq) {
    answer = {
      text: faq.faq.a[lang],
      actions: faq.faq.action ? [act[faq.faq.action](t)] : [],
    };
    nlp = { method: "faq", id: faq.faq.id, score: faq.score };
  } else if (sure) {
    answer = HANDLERS[intent](entities, ctx, t);
    nlp = { method: "nb", id: intent, score: nb.confidence };
  } else {
    answer = { text: t("bot.unknown") };
    nlp = { method: "none", id: nb.intent, score: nb.confidence };
  }

  return {
    lang,
    text: answer.text,
    actions: answer.actions ?? [],
    nlp: { ...nlp, lang, coverage: nb.coverage, entities },
  };
}
