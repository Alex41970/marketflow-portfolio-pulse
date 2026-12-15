// Mirrors redeem_term_deposit: simple interest for the full term, paid at maturity; closing early returns principal only.
const r2 = (n: number) => Math.round(n * 100) / 100;

export function maturityInterest(principal: number, ratePct: number, tenorMonths: number) {
  return r2((principal * ratePct) / 100 * (tenorMonths / 12));
}

/** Interest earned so far, shown for information; it is only paid at maturity. */
export function accruedInterest(principal: number, ratePct: number, tenorMonths: number, openedAt: string, maturesAt: string, now = Date.now()) {
  const start = new Date(openedAt).getTime(), end = new Date(maturesAt).getTime();
  const done = end > start ? Math.min(1, Math.max(0, (now - start) / (end - start))) : 1;
  return r2(maturityInterest(principal, ratePct, tenorMonths) * done);
}
