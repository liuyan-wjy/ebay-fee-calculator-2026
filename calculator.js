/**
 * 2026 US eBay Tiered Fee & Reverse-Pricing Solver (MIT)
 * Live interactive tool: https://feeprofitcalculator.com/
 */

export const PENALTIES = {
  none: 0,
  below: 0.06,
  below4: 0.07,
  inad: 0.05,
  inad4: 0.06
};

export const CATEGORIES = {
  standard: {
    none: [{ upTo: 7500, rate: 0.136 }, { upTo: Infinity, rate: 0.0235 }],
    basic: [{ upTo: 2500, rate: 0.127 }, { upTo: Infinity, rate: 0.0235 }],
    premium: [{ upTo: 2500, rate: 0.127 }, { upTo: Infinity, rate: 0.0235 }]
  },
  cards_coins: {
    none: [{ upTo: 7500, rate: 0.1325 }, { upTo: Infinity, rate: 0.0235 }],
    basic: [{ upTo: 2500, rate: 0.1235 }, { upTo: Infinity, rate: 0.0235 }],
    premium: [{ upTo: 2500, rate: 0.1235 }, { upTo: Infinity, rate: 0.0235 }]
  },
  sneakers: {
    sneakerRule: true,
    none: [{ upTo: 7500, rate: 0.136 }, { upTo: Infinity, rate: 0.0235 }],
    basic: [{ upTo: 2500, rate: 0.127 }, { upTo: Infinity, rate: 0.0235 }],
    premium: [{ upTo: 2500, rate: 0.127 }, { upTo: Infinity, rate: 0.0235 }]
  },
  books_media: {
    none: [{ upTo: 7500, rate: 0.153 }, { upTo: Infinity, rate: 0.0235 }],
    basic: [{ upTo: 2500, rate: 0.153 }, { upTo: Infinity, rate: 0.0235 }],
    premium: [{ upTo: 2500, rate: 0.153 }, { upTo: Infinity, rate: 0.0235 }]
  },
  handbags: {
    none: [{ upTo: 2000, rate: 0.15 }, { upTo: Infinity, rate: 0.09 }],
    basic: [{ upTo: 2000, rate: 0.15 }, { upTo: Infinity, rate: 0.09 }],
    premium: [{ upTo: 2000, rate: 0.15 }, { upTo: Infinity, rate: 0.09 }]
  },
  jewelry: {
    none: [{ upTo: 5000, rate: 0.15 }, { upTo: Infinity, rate: 0.09 }],
    basic: [{ upTo: 5000, rate: 0.15 }, { upTo: Infinity, rate: 0.09 }],
    premium: [{ upTo: 5000, rate: 0.15 }, { upTo: Infinity, rate: 0.09 }]
  },
  watches: {
    none: [{ upTo: 1000, rate: 0.15 }, { upTo: 7500, rate: 0.065 }, { upTo: Infinity, rate: 0.03 }],
    basic: [{ upTo: 1000, rate: 0.15 }, { upTo: 7500, rate: 0.065 }, { upTo: Infinity, rate: 0.03 }],
    premium: [{ upTo: 1000, rate: 0.15 }, { upTo: 7500, rate: 0.065 }, { upTo: Infinity, rate: 0.03 }]
  },
  guitars: {
    none: [{ upTo: 7500, rate: 0.067 }, { upTo: Infinity, rate: 0.0235 }],
    basic: [{ upTo: 2500, rate: 0.067 }, { upTo: Infinity, rate: 0.0235 }],
    premium: [{ upTo: 2500, rate: 0.067 }, { upTo: Infinity, rate: 0.0235 }]
  },
  computers: {
    none: [{ upTo: 7500, rate: 0.136 }, { upTo: Infinity, rate: 0.0235 }],
    basic: [{ upTo: 2500, rate: 0.0735 }, { upTo: Infinity, rate: 0.0235 }],
    premium: [{ upTo: 2500, rate: 0.0735 }, { upTo: Infinity, rate: 0.0235 }]
  },
  bullion: {
    none: [{ upTo: 7500, rate: 0.136 }, { upTo: Infinity, rate: 0.07 }],
    basic: [{ upTo: 7500, rate: 0.136 }, { upTo: Infinity, rate: 0.07 }],
    premium: [{ upTo: 7500, rate: 0.136 }, { upTo: Infinity, rate: 0.07 }]
  }
};

export function calcTieredFvf(amount, tiers) {
  let prev = 0;
  let total = 0;
  for (const tier of tiers) {
    if (amount <= prev) break;
    const slice = Math.min(amount, tier.upTo) - prev;
    total += slice * tier.rate;
    prev = tier.upTo;
  }
  return total;
}

export function computeOrder(unitPrice, opts = {}) {
  const qty = Math.max(1, Math.round(opts.qty || 1));
  const itemSubtotal = Math.max(0, unitPrice) * qty;
  const buyerShip = Math.max(0, opts.buyerShip || 0);
  const revenue = itemSubtotal + buyerShip;
  const tax = revenue * (Math.max(0, opts.taxRate || 0) / 100);
  const feeBase = revenue + tax;

  const cat = CATEGORIES[opts.category] || CATEGORIES.standard;
  const store = opts.store || "none";
  let fvfRaw = 0;
  let fixedFee = feeBase <= 0 ? 0 : (feeBase <= 10 ? 0.30 : 0.40);

  if (cat.sneakerRule && unitPrice >= 150) {
    fvfRaw = feeBase * (store === "basic" || store === "premium" ? 0.07 : 0.08);
    fixedFee = 0;
  } else {
    fvfRaw = calcTieredFvf(feeBase, cat[store] || cat.none);
  }

  const trpDiscount = opts.trp ? fvfRaw * 0.10 : 0;
  const adFee = feeBase * (Math.max(0, opts.adRate || 0) / 100);
  const intlFee = opts.intl ? feeBase * 0.0165 : 0;
  const penaltyFee = feeBase * (PENALTIES[opts.penalty] || 0);
  const insertionFee = opts.insertion ? 0.35 : 0;
  const otherFee = Math.max(0, opts.otherFee || 0);

  const totalFees = (fvfRaw - trpDiscount) + fixedFee + adFee + intlFee + penaltyFee + insertionFee + otherFee;
  const payout = revenue - totalFees;
  const sellerCosts = (Math.max(0, opts.cogs || 0) * qty) + Math.max(0, opts.sellerShip || 0);
  const netProfit = payout - sellerCosts;

  return {
    unitPrice, qty, revenue, tax, feeBase, fvfRaw, trpDiscount, fixedFee,
    adFee, intlFee, penaltyFee, insertionFee, otherFee, totalFees, payout, sellerCosts, netProfit,
    margin: revenue > 0 ? (netProfit / revenue) * 100 : 0,
    roi: sellerCosts > 0 ? (netProfit / sellerCosts) * 100 : 0
  };
}

export function solveUnitPrice(opts, targetFn) {
  let lo = 0;
  let hi = 25;
  for (let i = 0; i < 20; i++) {
    if (targetFn(computeOrder(hi, opts)) >= 0) break;
    hi *= 2;
    if (hi > 500000) return NaN;
  }
  for (let j = 0; j < 44; j++) {
    const mid = (lo + hi) / 2;
    if (targetFn(computeOrder(mid, opts)) >= 0) hi = mid;
    else lo = mid;
  }
  return Math.ceil(hi * 100) / 100;
}
