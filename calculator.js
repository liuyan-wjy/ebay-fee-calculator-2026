/**
 * 2026 US eBay Per-Item Tiered/Flat Fee & Reverse-Pricing Solver (MIT)
 * Live interactive tool: https://feeprofitcalculator.com/
 */

const EPS = 1e-9;

export const PENALTIES = {
  none: 0,
  below: 0.06,
  below4: 0.07,
  inad: 0.05,
  inad4: 0.06
};

export const CATEGORIES = {
  standard: {
    none: { mode: "tiered", tiers: [{ upTo: 7500, rate: 0.136 }, { upTo: Infinity, rate: 0.0235 }] },
    basic: { mode: "tiered", tiers: [{ upTo: 2500, rate: 0.127 }, { upTo: Infinity, rate: 0.0235 }] },
    premium: { mode: "tiered", tiers: [{ upTo: 2500, rate: 0.127 }, { upTo: Infinity, rate: 0.0235 }] }
  },
  cards_coins: {
    none: { mode: "tiered", tiers: [{ upTo: 7500, rate: 0.1325 }, { upTo: Infinity, rate: 0.0235 }] },
    basic: { mode: "tiered", tiers: [{ upTo: 2500, rate: 0.1235 }, { upTo: Infinity, rate: 0.0235 }] },
    premium: { mode: "tiered", tiers: [{ upTo: 2500, rate: 0.1235 }, { upTo: Infinity, rate: 0.0235 }] }
  },
  coins: {
    none: { mode: "tiered", tiers: [{ upTo: 7500, rate: 0.1325 }, { upTo: Infinity, rate: 0.0235 }] },
    basic: { mode: "tiered", tiers: [{ upTo: 4000, rate: 0.09 }, { upTo: Infinity, rate: 0.0235 }] },
    premium: { mode: "tiered", tiers: [{ upTo: 4000, rate: 0.09 }, { upTo: Infinity, rate: 0.0235 }] }
  },
  sneakers: {
    sneakerRule: true,
    none: { mode: "tiered", tiers: [{ upTo: 7500, rate: 0.136 }, { upTo: Infinity, rate: 0.0235 }] },
    basic: { mode: "tiered", tiers: [{ upTo: 2500, rate: 0.127 }, { upTo: Infinity, rate: 0.0235 }] },
    premium: { mode: "tiered", tiers: [{ upTo: 2500, rate: 0.127 }, { upTo: Infinity, rate: 0.0235 }] }
  },
  books_media: {
    none: { mode: "tiered", tiers: [{ upTo: 7500, rate: 0.153 }, { upTo: Infinity, rate: 0.0235 }] },
    basic: { mode: "tiered", tiers: [{ upTo: 2500, rate: 0.153 }, { upTo: Infinity, rate: 0.0235 }] },
    premium: { mode: "tiered", tiers: [{ upTo: 2500, rate: 0.153 }, { upTo: Infinity, rate: 0.0235 }] }
  },
  handbags: {
    none: { mode: "flat", tiers: [{ upTo: 2000, rate: 0.15 }, { upTo: Infinity, rate: 0.09 }] },
    basic: { mode: "flat", tiers: [{ upTo: 2000, rate: 0.13 }, { upTo: Infinity, rate: 0.07 }] },
    premium: { mode: "flat", tiers: [{ upTo: 2000, rate: 0.13 }, { upTo: Infinity, rate: 0.07 }] }
  },
  jewelry: {
    none: { mode: "flat", tiers: [{ upTo: 5000, rate: 0.15 }, { upTo: Infinity, rate: 0.09 }] },
    basic: { mode: "flat", tiers: [{ upTo: 5000, rate: 0.13 }, { upTo: Infinity, rate: 0.07 }] },
    premium: { mode: "flat", tiers: [{ upTo: 5000, rate: 0.13 }, { upTo: Infinity, rate: 0.07 }] }
  },
  watches: {
    none: { mode: "tiered", tiers: [{ upTo: 1000, rate: 0.15 }, { upTo: 7500, rate: 0.065 }, { upTo: Infinity, rate: 0.03 }] },
    basic: { mode: "tiered", tiers: [{ upTo: 1000, rate: 0.125 }, { upTo: 5000, rate: 0.04 }, { upTo: Infinity, rate: 0.03 }] },
    premium: { mode: "tiered", tiers: [{ upTo: 1000, rate: 0.125 }, { upTo: 5000, rate: 0.04 }, { upTo: Infinity, rate: 0.03 }] }
  },
  guitars: {
    none: { mode: "tiered", tiers: [{ upTo: 7500, rate: 0.067 }, { upTo: Infinity, rate: 0.0235 }] },
    basic: { mode: "tiered", tiers: [{ upTo: 2500, rate: 0.067 }, { upTo: Infinity, rate: 0.0235 }] },
    premium: { mode: "tiered", tiers: [{ upTo: 2500, rate: 0.067 }, { upTo: Infinity, rate: 0.0235 }] }
  },
  computers: {
    none: { mode: "tiered", tiers: [{ upTo: 7500, rate: 0.136 }, { upTo: Infinity, rate: 0.0235 }] },
    basic: { mode: "tiered", tiers: [{ upTo: 2500, rate: 0.0735 }, { upTo: Infinity, rate: 0.0235 }] },
    premium: { mode: "tiered", tiers: [{ upTo: 2500, rate: 0.0735 }, { upTo: Infinity, rate: 0.0235 }] }
  },
  bullion: {
    none: { mode: "flat", tiers: [{ upTo: 7500, rate: 0.136 }, { upTo: Infinity, rate: 0.07 }] },
    basic: { mode: "flat", tiers: [{ upTo: 1500, rate: 0.075 }, { upTo: 10000, rate: 0.05 }, { upTo: Infinity, rate: 0.045 }] },
    premium: { mode: "flat", tiers: [{ upTo: 1500, rate: 0.075 }, { upTo: 10000, rate: 0.05 }, { upTo: Infinity, rate: 0.045 }] }
  }
};

export function calcScheduleFvf(perItemAmount, schedule) {
  if (perItemAmount <= 0) return 0;
  const tiers = schedule.tiers;
  if (schedule.mode === "flat") {
    for (const tier of tiers) {
      if (perItemAmount <= tier.upTo + EPS) return perItemAmount * tier.rate;
    }
    return perItemAmount * tiers[tiers.length - 1].rate;
  }
  let prev = 0;
  let total = 0;
  for (const tier of tiers) {
    if (perItemAmount <= prev + EPS) break;
    const slice = Math.min(perItemAmount, tier.upTo) - prev;
    total += slice * tier.rate;
    prev = tier.upTo;
  }
  return total;
}

const INSERTION_FEE = { none: 0.35, basic: 0.25, premium: 0.10 };

export function computeOrder(unitPrice, opts = {}) {
  const qty = Math.max(1, Math.round(opts.qty || 1));
  const itemSubtotal = Math.max(0, unitPrice) * qty;
  const buyerShip = Math.max(0, opts.buyerShip || 0);
  const revenue = itemSubtotal + buyerShip;
  const tax = revenue * (Math.max(0, opts.taxRate || 0) / 100);
  const feeBase = revenue + tax;
  const perItemBase = feeBase / qty;

  const cat = CATEGORIES[opts.category] || CATEGORIES.standard;
  const store = opts.store || "none";
  let fvfRaw = 0;
  let fixedFee = feeBase <= EPS ? 0 : (feeBase <= 10 + EPS ? 0.30 : 0.40);

  if (cat.sneakerRule && perItemBase + EPS >= 150) {
    fvfRaw = (perItemBase * (store === "basic" || store === "premium" ? 0.07 : 0.08)) * qty;
    fixedFee = 0;
  } else {
    fvfRaw = calcScheduleFvf(perItemBase, cat[store] || cat.none) * qty;
  }

  const trpDiscount = opts.trp ? fvfRaw * 0.10 : 0;
  const adFee = feeBase * (Math.max(0, opts.adRate || 0) / 100);
  const intlFee = opts.intl ? feeBase * 0.0165 : 0;
  const penaltyFee = feeBase * (PENALTIES[opts.penalty] || 0);
  // Fixed-price insertion fee after the monthly zero-insertion allowance (eBay US store fees page).
  const insertionFee = opts.insertion ? (INSERTION_FEE[store] ?? INSERTION_FEE.none) : 0;
  const otherFee = Math.max(0, opts.otherFee || 0);

  const totalFees = (fvfRaw - trpDiscount) + fixedFee + adFee + intlFee + penaltyFee + insertionFee + otherFee;
  const payout = revenue - totalFees;
  const sellerCosts = (Math.max(0, opts.cogs || 0) * qty) + Math.max(0, opts.sellerShip || 0);
  const netProfit = payout - sellerCosts;

  return {
    unitPrice, qty, revenue, tax, feeBase, perItemBase, fvfRaw, trpDiscount, fixedFee,
    adFee, intlFee, penaltyFee, insertionFee, otherFee, totalFees, payout, sellerCosts, netProfit,
    margin: revenue > 0 ? (netProfit / revenue) * 100 : 0,
    roi: sellerCosts > 0 ? (netProfit / sellerCosts) * 100 : 0
  };
}

function bisectUnitPrice(opts, targetFn, lo, hi) {
  for (let j = 0; j < 44 && (hi - lo) > 1e-6; j++) {
    const mid = (lo + hi) * 0.5;
    if (targetFn(computeOrder(mid, opts)) >= 0) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  let cand = Math.round(hi * 100) / 100;
  for (let s = 0; s < 3 && targetFn(computeOrder(cand, opts)) < -EPS; s++) {
    cand = Math.round((cand + 0.01) * 100) / 100;
  }
  for (let s = 0; s < 3 && cand >= 0.01; s++) {
    const prev = Math.round((cand - 0.01) * 100) / 100;
    if (targetFn(computeOrder(prev, opts)) >= -EPS) {
      cand = prev;
    } else {
      break;
    }
  }
  return cand;
}

// Fees jump at a few order totals (the $10 per-order fee step, whole-sale
// flat brackets, the $150 sneaker rule), so profit is only monotonic between
// those points. Returns the last whole-cent unit price of each segment.
function feeBreakpointPrices(opts) {
  const qty = Math.max(1, Math.round(opts.qty || 1));
  const buyerShip = Math.max(0, opts.buyerShip || 0);
  const taxMul = 1 + Math.max(0, opts.taxRate || 0) / 100;
  const cat = CATEGORIES[opts.category] || CATEGORIES.standard;
  const schedule = cat[opts.store || "none"] || cat.none;
  const limits = [{ base: 10, strict: false }];
  if (schedule.mode === "flat") {
    schedule.tiers.forEach((t) => {
      if (Number.isFinite(t.upTo)) limits.push({ base: t.upTo * qty, strict: false });
    });
  }
  if (cat.sneakerRule) limits.push({ base: 150 * qty, strict: true });
  const prices = [];
  limits.forEach((lim) => {
    const raw = (lim.base / taxMul - buyerShip) / qty;
    if (!(raw > 0)) return;
    let p = Math.floor(raw * 100 + 1e-6) / 100;
    for (let s = 0; s < 3 && p >= 0; s++) {
      const fb = computeOrder(p, opts).feeBase;
      const inside = lim.strict ? fb + EPS < lim.base : fb <= lim.base + EPS;
      if (inside) break;
      p = Math.round((p - 0.01) * 100) / 100;
    }
    if (p > 0) prices.push(p);
  });
  return prices.sort((a, b) => a - b);
}

export function solveUnitPrice(opts, targetFn) {
  if (targetFn(computeOrder(0, opts)) >= -EPS) return 0;
  let lo = 0;
  const breaks = feeBreakpointPrices(opts);
  for (let i = 0; i < breaks.length; i++) {
    if (targetFn(computeOrder(breaks[i], opts)) >= -EPS) {
      return bisectUnitPrice(opts, targetFn, lo, breaks[i]);
    }
    lo = breaks[i];
  }
  const qty = Math.max(1, Math.round(opts.qty || 1));
  const estCost = (Math.max(0, opts.cogs || 0) + Math.max(0, opts.sellerShip || 0) / qty) * 1.45;
  let hi = Math.max(lo + 25, Math.min(500000, estCost + 10));
  for (let i = 0; i < 20; i++) {
    if (targetFn(computeOrder(hi, opts)) >= 0) break;
    lo = hi;
    hi *= 2;
    if (hi > 500000) return NaN;
  }
  if (targetFn(computeOrder(hi, opts)) < 0) return NaN;
  return bisectUnitPrice(opts, targetFn, lo, hi);
}
