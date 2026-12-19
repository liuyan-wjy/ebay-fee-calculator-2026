# 2026 US eBay, Vinted & Depop Fee Schedule & Reverse-Pricing Reference

[![Live Interactive Calculator](https://img.shields.io/badge/Live_Tool-feeprofitcalculator.com-185C43?style=flat-square)](https://feeprofitcalculator.com/)
[![Vinted Fee Calculator 2026](https://img.shields.io/badge/Tool-Vinted_Fee_Calculator-185C43?style=flat-square)](https://feeprofitcalculator.com/vinted-fee-calculator)
[![Vinted vs eBay 2026](https://img.shields.io/badge/Guide-Vinted_vs_eBay_2026-2A7F62?style=flat-square)](https://feeprofitcalculator.com/vinted-vs-ebay)
[![Depop Fee Calculator 2026](https://img.shields.io/badge/Tool-Depop_Fee_Calculator-185C43?style=flat-square)](https://feeprofitcalculator.com/depop-fee-calculator)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)

Machine-readable **2026 US eBay seller fee tables** (`ebay-us-fees-2026.json`) and a zero-dependency JavaScript reference implementation (`calculator.js`) for calculating **per-item** tiered & flat-bracket Final Value Fees (FVF), buyer sales-tax fee drag, seller performance surcharges, and exact cliff-aware break-even / target listing prices via binary search.

> **Want to run calculations visually in your browser (desktop or mobile, no login)?**  
> Use the full interactive browser-local suite at **[feeprofitcalculator.com](https://feeprofitcalculator.com/)** — including the [2026 US Vinted Fee Calculator](https://feeprofitcalculator.com/vinted-fee-calculator), [2026 US Depop Fee Calculator](https://feeprofitcalculator.com/depop-fee-calculator), and side-by-side [Vinted vs. eBay (2026) Payout Guide](https://feeprofitcalculator.com/vinted-vs-ebay).

---

## Why This Reference Exists

Naive seller calculators use `minPrice = (cost + fixed + profit) / (1 - 0.136)`, which routinely underprices real US eBay orders by **$1–$4+** (and miscalculates multi-quantity orders by hundreds of dollars) because:

1. **Sales Tax, Shipping & Per-Item Thresholds**: eBay US computes Final Value Fees on `Total Amount of Sale = itemPrice * qty + buyerShipping + salesTax` (where `buyerShipping` is shipping paid to the seller), evaluating all category dollar thresholds **per item** (`perItemBase = feeBase / qty`) while charging the `$0.30 / $0.40` fixed fee **once per order**. *(Exception: on eligible Authenticity Guarantee sneaker orders using eBay's free FedEx label, eBay collects the buyer's `$14.95` flat shipping directly and excludes it and any shipping tax from seller revenue, FVF, Promoted Listings ads, and the `$150` threshold check — pass `buyerShip: 0`.)*
2. **Marginal Tiers vs. Whole-Item Bracket Cliffs**:
   - **Standard categories (marginal per item)**: **13.6%** up to $7,500 (**12.7%** up to $2,500 with Basic+ Store), then **2.35%** on the portion above.
   - **Athletic Shoes / Sneakers (`$150+` effective fee base per pair)**: qualifying US men's & women's Athletic Shoes check `perItemBase >= 150` and drop to **8.0% flat** (**7.0%** with Basic+ Store) with **$0.00** fixed fee (a category rule independent of Authenticity Guarantee) — pairs under $150 revert to standard rates + fixed fee.
   - **Women's Bags & Handbags (whole-item flat switch per item)**: **15%** if `<= $2,000`, **9%** flat if `> $2,000` (Basic+ Store: **13% / 7%**).
   - **Jewelry excl. Watches (whole-item flat switch per item)**: **15%** if `<= $5,000`, **9%** flat if `> $5,000` (Basic+ Store: **13% / 7%**).
   - **Bullion (per item)**: No Store **whole-item flat** **13.6%** if `<= $7,500`, **7%** flat if `> $7,500`; Basic+ Store **whole-item flat** **7.5%** if `<= $1,500`, **5%** if `<= $10,000`, **4.5%** if `> $10,000` (a $3,000 bar pays 5% = $150 + $0.40).
   - **Watches (3-tier marginal per item)**: No Store **15%** up to $1k / **6.5%** $1k–$7.5k / **3%** over $7.5k; Basic+ Store **12.5%** up to $1k / **4%** $1k–$5k / **3%** over $5k.
   - **Guitars & Basses** (**6.7%**), **Computers & Tablets** (**7.35%** Basic+ Store), **Trading Cards & Comics** (**13.25% / 12.35%**), **Coins & Paper Money excl. Bullion** (**13.25%** up to $7,500 / **9%** up to $4,000 Basic+ Store), **Books & Media** (**15.3%**).
3. **Modifier Scope & Non-Stacking Penalties**:
   - **Top Rated Plus (-10%)** discounts the FVF percentage only—never fixed fees, Promoted Listings ad fees, or the 1.65% international fee.
   - **Below Standard (+6% / +7% after 4 consecutive months)** and **Very High INAD (+5% / +6%)** surcharges do not stack on the same transaction.
   - **Insertion Fee**: per fixed-price listing beyond free monthly allotments — $0.35 No Store (250 free), $0.25 Basic Store (1,000 free), $0.10 Premium Store.

---

## Quick Usage (Node.js / Browser ESM)

```js
import { computeOrder, solveUnitPrice } from "./calculator.js";

// 1. Forward profit & fee breakdown ($100 jacket, $12 buyer ship, 7% sales tax)
const order = computeOrder(100, {
  buyerShip: 12,
  cogs: 38,
  sellerShip: 11,
  category: "standard",
  store: "none",
  taxRate: 7
});
console.log({
  feeBase: order.feeBase.toFixed(2),       // "119.84"
  totalFees: order.totalFees.toFixed(2),   // "16.70"
  netProfit: order.netProfit.toFixed(2)    // "46.30"
});

// 2. Authenticity Guarantee Sneakers ($185 Jordan 4, free eBay FedEx label -> buyerShip: 0, sellerShip: 0)
const agSneakers = computeOrder(185, {
  buyerShip: 0,
  cogs: 110,
  sellerShip: 0,
  category: "sneakers",
  store: "none",
  taxRate: 7
});
console.log({
  feeBase: agSneakers.feeBase.toFixed(2),     // "197.95"
  totalFees: agSneakers.totalFees.toFixed(2), // "15.84" (8% flat, $0 fixed)
  netProfit: agSneakers.netProfit.toFixed(2)  // "59.16"
});

// 3. Multi-quantity order (2 x $5,000 Standard No Store -> $7,500 threshold applies per item)
const multi = computeOrder(5000, { qty: 2, category: "standard", store: "none", taxRate: 0 });
console.log("Multi-qty fees:", multi.totalFees.toFixed(2)); // "1360.40"

// 4. Whole-item flat bracket (Jewelry excl. Watches at $5,001 -> 9% flat across full sale)
const ring = computeOrder(5001, { category: "jewelry", store: "none", taxRate: 0 });
console.log("Jewelry $5,001 fees:", ring.totalFees.toFixed(2)); // "450.49"

// 5. Reverse-solve minimum listing price to clear exactly $25 net profit
const minListPrice = solveUnitPrice(
  { buyerShip: 12, cogs: 38, sellerShip: 11, category: "standard", store: "none", taxRate: 7 },
  (r) => r.netProfit - 25
);
console.log("Minimum listing price:", minListPrice); // 75.08
```

---

## Official Primary Sources (Verified December 19, 2026)

- [eBay US Standard Selling Fees (`id=4822`)](https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees?id=4822)
- [eBay US Store Selling Fees (`id=4809`)](https://www.ebay.com/help/selling/fees-credits-invoices/store-selling-fees?id=4809)
- [eBay Authenticity Guarantee Sneakers Fee Rules](https://pages.ebay.com/promo/2023/0512/sneakers.html)
- [Seller Performance Policy — Below Standard (`id=4347`)](https://www.ebay.com/help/policies/selling-policies/seller-performance-policy?id=4347)
- [Service Metrics Policy — Very High INAD (`id=4769`)](https://www.ebay.com/help/policies/selling-policies/seller-performance-policy/service-metrics-policy?id=4769)
- [Vinted US Price List & Commercial Selling Policy](https://www.vinted.com/pricelist)
- [Depop US Selling Fees & 12% Boost Policy](https://depophelp.zendesk.com/hc/en-gb/articles/360001791127-Selling-fees-and-charges)

---

## Related Calculators & Guides (2026 US)

- **Interactive 2026 eBay Fee & Reverse-Price Calculator**: [https://feeprofitcalculator.com/](https://feeprofitcalculator.com/)
- **2026 US Vinted Fee Calculator (0% Seller Fee + Buyer Total Estimator)**: [https://feeprofitcalculator.com/vinted-fee-calculator](https://feeprofitcalculator.com/vinted-fee-calculator)
- **2026 US Vinted vs. eBay Seller Fees & Payout Guide**: [https://feeprofitcalculator.com/vinted-vs-ebay](https://feeprofitcalculator.com/vinted-vs-ebay)
- **2026 US Depop Fee Calculator (0% Fee + 3.3%+$0.45 + 12% Boost)**: [https://feeprofitcalculator.com/depop-fee-calculator](https://feeprofitcalculator.com/depop-fee-calculator)
- **2026 US Vinted vs. Depop Comparison**: [https://feeprofitcalculator.com/vinted-vs-depop](https://feeprofitcalculator.com/vinted-vs-depop)
- **2026 US Vinted vs. Poshmark Comparison**: [https://feeprofitcalculator.com/vinted-vs-poshmark](https://feeprofitcalculator.com/vinted-vs-poshmark)
- **Methodology & Fee Audit Log**: [https://feeprofitcalculator.com/about](https://feeprofitcalculator.com/about)

*Independent open-source reference — not affiliated with eBay Inc., Poshmark, Vinted, Mercari, or Depop.*
