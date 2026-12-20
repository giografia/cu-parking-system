import { ngrams } from "./text";

// gram -> share of the document
function termFreq(grams) {
  const tf = new Map();
  for (const g of grams) tf.set(g, (tf.get(g) ?? 0) + 1);
  for (const [g, c] of tf) tf.set(g, c / grams.length);
  return tf;
}

// TF × IDF vector + its length (for cosine)
function weigh(tf, idf) {
  const v = new Map();
  let sum = 0;
  for (const [g, t] of tf) {
    const w = t * (idf.get(g) ?? 0); // grams unknown to the FAQ get weight 0
    if (w) {
      v.set(g, w);
      sum += w * w;
    }
  }
  return { v, norm: Math.sqrt(sum) };
}

function cosine(a, b) {
  if (!a.norm || !b.norm) return 0;
  const [small, big] = a.v.size < b.v.size ? [a, b] : [b, a];
  let dot = 0;
  for (const [g, w] of small.v) dot += w * (big.v.get(g) ?? 0);
  return dot / (a.norm * b.norm);
}

export function buildFaqIndex(faqs) {
  // one document per FAQ = all its EN + KA question variants
  const docs = faqs.map((f) =>
    termFreq(ngrams([...f.q.en, ...f.q.ka].join(" "))),
  );

  const df = new Map(); // in how many documents each gram appears
  for (const tf of docs)
    for (const g of tf.keys()) df.set(g, (df.get(g) ?? 0) + 1);

  const N = docs.length;
  const idf = new Map();
  for (const [g, d] of df) idf.set(g, Math.log((N + 1) / (d + 1)) + 1);

  return { faqs, idf, vectors: docs.map((tf) => weigh(tf, idf)) };
}

export function searchFaq(index, text) {
  const grams = ngrams(text);
  if (!grams.length) return { faq: null, score: 0 };

  const query = weigh(termFreq(grams), index.idf);
  let best = { faq: null, score: 0 };

  index.vectors.forEach((vec, i) => {
    const score = cosine(query, vec);
    if (score > best.score) best = { faq: index.faqs[i], score };
  });

  return best;
}
