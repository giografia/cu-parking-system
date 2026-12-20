function isGeorgian(code) {
  return (
    (code >= 0x10a0 && code <= 0x10ff) || (code >= 0x1c90 && code <= 0x1cbf)
  );
}

export function detectLang(text) {
  let ka = 0;
  let en = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (isGeorgian(code)) ka++;
    else if ((ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z")) en++;
  }
  return ka > en ? "ka" : "en";
}

export function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

//character n-grams per word
export function ngrams(text, n = 3) {
  const grams = [];
  for (const word of normalize(text).split(" ")) {
    if (!word) continue;
    const padded = ` ${word} `;
    for (let i = 0; i <= padded.length - n; i++) {
      grams.push(padded.slice(i, i + n));
    }
  }
  return grams;
}
