import { LOTS } from "../../data/lots";
import { SPACES } from "../../data/spaces";
import { OPEN_HOUR } from "../../data/tariffs";

const LOT_IDS = LOTS.map((l) => l.id).join(""); // "ABC"
const SPACE_IDS = new Set(SPACES.map((s) => s.id));

const PLATE_RE = /\b([A-Z]{2})-?(\d{3})-?([A-Z]{2})\b/i;
const SPACE_RE = new RegExp(String.raw`\b([${LOT_IDS}])-?(\d{1,2})\b`, "i");
const LOT_RES = [
  new RegExp(String.raw`\blot\s+([${LOT_IDS}])\b`, "i"), // "lot A"
  new RegExp(String.raw`\b([${LOT_IDS}])\s*-?\s*პარკინგ`, "i"), // "A პარკინგი"
  new RegExp(String.raw`\b([${LOT_IDS}])-?(?:ში|ზე)`, "i"), // "B-ში"
];

// A time is 1–2 digits (+ optional :MM), not glued to letters/digits/colons before it
const T = String.raw`(?<![\w:])(\d{1,2}(?::\d{2})?)`;
const RANGE_RE = /(?<![\w:])(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/; // "10:00-14:00"
const FROM_RES = [
  new RegExp(String.raw`\b(?:from|between)\s+${T}`, "i"),
  new RegExp(String.raw`${T}\s*-?\s*(?:საათ)?ი?დან`), // "10-დან", "10 საათიდან"
];
const TO_RES = [
  new RegExp(String.raw`\b(?:to|until|till|and)\s+${T}`, "i"),
  new RegExp(String.raw`${T}\s*-?\s*(?:საათ)?ა?მდე`), // "14-მდე", "14 საათამდე"
];

// Durations: a number not part of a time, followed by a unit
const NUM = String.raw`(?<![\d:])(\d+(?:[.,]\d+)?)`;
const HOUR_RES = [
  new RegExp(String.raw`${NUM}\s*(?:h|hrs?|hours?)\b`, "i"),
  new RegExp(String.raw`${NUM}\s*(?:სთ|საათ)(?!ამდე|იდან|დან)`),
];
const MIN_RES = [
  new RegExp(String.raw`${NUM}\s*(?:min|mins|minutes?)\b`, "i"),
  new RegExp(String.raw`${NUM}\s*(?:წთ|წუთ)`),
];
const WORD_NUM = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  ერთი: 1,
  ორი: 2,
  სამი: 3,
  ოთხი: 4,
  ხუთი: 5,
  ექვსი: 6,
};
const WORD_HOURS_RE = new RegExp(
  String.raw`(${Object.keys(WORD_NUM).join("|")})\s+(?:hours?|საათ)`,
  "i",
);

// "9" -> "09:00"; hours before opening are read as PM ("5" -> "17:00")
function toTime(str) {
  const [h, m = "0"] = str.split(":");
  let hh = Number(h);
  const mm = Number(m);
  if (hh < OPEN_HOUR && hh + 12 <= 23) hh += 12;
  if (hh > 23 || mm > 59) return null;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function firstTime(text, regexes) {
  for (const re of regexes) {
    const m = text.match(re);
    if (m) return toTime(m[1]);
  }
  return null;
}

function findDuration(text) {
  const num = (s) => Number(s.replace(",", "."));
  let minutes = 0;

  for (const re of HOUR_RES) {
    const m = text.match(re);
    if (m) {
      minutes += num(m[1]) * 60;
      break;
    }
  }
  if (!minutes) {
    const w = text.match(WORD_HOURS_RE);
    if (w) minutes += WORD_NUM[w[1].toLowerCase()] * 60;
  }
  for (const re of MIN_RES) {
    const m = text.match(re);
    if (m) {
      minutes += num(m[1]);
      break;
    }
  }
  return minutes ? Math.round(minutes) : null;
}

// { lot, spaceId, from, to, duration (min), plate }; missing ones are null
export function extractEntities(raw) {
  let text = raw;
  const out = {
    lot: null,
    spaceId: null,
    from: null,
    to: null,
    duration: null,
    plate: null,
  };

  const p = text.match(PLATE_RE);
  if (p) {
    out.plate = `${p[1]}-${p[2]}-${p[3]}`.toUpperCase();
    text = text.replace(p[0], " "); // so the plates digits arent read as times
  }

  const s = text.match(SPACE_RE);
  if (s) {
    const id = `${s[1].toUpperCase()}${Number(s[2])}`;
    if (SPACE_IDS.has(id)) {
      out.spaceId = id;
      out.lot = s[1].toUpperCase();
    }
  }

  if (!out.lot) {
    for (const re of LOT_RES) {
      const m = text.match(re);
      if (m) {
        out.lot = m[1].toUpperCase();
        break;
      }
    }
  }

  const range = text.match(RANGE_RE);
  if (range) {
    out.from = toTime(range[1]);
    out.to = toTime(range[2]);
  } else {
    out.from = firstTime(text, FROM_RES);
    out.to = firstTime(text, TO_RES);
  }

  out.duration = findDuration(text);
  return out;
}
