//propositional logic
export const not = (a) => ({ not: a });
export const and = (...xs) => ({ and: xs });
export const or = (...xs) => ({ or: xs });

//is sentence true for given facts(unknown symbol = false)
export function holds(s, facts) {
  if (typeof s === "string") return facts[s] === true;
  if (s.not) return !holds(s.not, facts);
  if (s.and) return s.and.every((x) => holds(x, facts));
  if (s.or) return s.or.some((x) => holds(x, facts));
  return false;
}

/*forward chaining, keep firing rules until nothing new is learned
rules = [{id, if: sentence, then: symbol}]
*/
export function forwardChain(rules, startFacts) {
  const facts = { ...startFacts };
  const fired = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (const rule of rules) {
      if (facts[rule.then]) continue; //already knows
      if (holds(rule.if, facts)) {
        facts[rule.then] = true;
        fired.push(rule);
        changed = true;
      }
    }
  }
  return { facts, fired };
}

//vipSpace ^ notVipSpace -> denied
export function toText(s) {
  if (typeof s === "string") return s;
  if (s.not) return `¬${toText(s.not)}`;
  if (s.and) return s.and.map(toText).join(" ∧ ");
  if (s.or) return `(${s.or.map(toText).join(" ∨ ")})`;
  return "";
}
export const ruleText = (r) => `${toText(r.if)} -> ${r.then}`;
