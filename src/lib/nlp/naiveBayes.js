import { ngrams } from "./text";

//[{ text, intent }]
export function trainNaiveBayes(examples) {
  const counts = {};
  const totals = {};
  const docs = {};
  const vocab = new Set();

  for (const { text, intent } of examples) {
    counts[intent] ??= {};
    totals[intent] ??= 0;
    docs[intent] = (docs[intent] ?? 0) + 1;

    for (const g of ngrams(text)) {
      counts[intent][g] = (counts[intent][g] ?? 0) + 1;
      totals[intent] += 1;
      vocab.add(g);
    }
  }

  return {
    counts,
    totals,
    docs,
    vocab,
    n: examples.length,
    intents: Object.keys(docs),
  };
}

export function classify(model, text) {
  const all = ngrams(text);
  const grams = all.filter((g) => model.vocab.has(g)); // unknown grams carry no evidence
  const coverage = all.length ? grams.length / all.length : 0;

  if (!grams.length) {
    return { intent: null, confidence: 0, coverage, ranked: [] };
  }

  const scores = model.intents.map((intent) => {
    let logP = Math.log(model.docs[intent] / model.n); // prior
    const denom = model.totals[intent] + model.vocab.size; // Laplace smoothing
    for (const g of grams) {
      logP += Math.log(((model.counts[intent][g] ?? 0) + 1) / denom);
    }
    return { intent, logP };
  });

  // log scores -> probabilities (softmax, shifted by max to avoid underflow)
  const max = Math.max(...scores.map((s) => s.logP));
  const exps = scores.map((s) => Math.exp(s.logP - max));
  const sum = exps.reduce((a, b) => a + b, 0);

  const ranked = scores
    .map((s, i) => ({ intent: s.intent, p: exps[i] / sum }))
    .sort((a, b) => b.p - a.p);

  return {
    intent: ranked[0].intent,
    confidence: ranked[0].p,
    coverage,
    ranked,
  };
}
