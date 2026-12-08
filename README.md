# 2026 US eBay Fee Schedule & Reverse-Pricing Reference

[![Live Interactive Calculator](https://img.shields.io/badge/Live_Tool-feeprofitcalculator.com-185C43?style=flat-square)](https://feeprofitcalculator.com/)
[![Vinted vs Poshmark 2026](https://img.shields.io/badge/Guide-Vinted_vs_Poshmark_2026-2A7F62?style=flat-square)](https://feeprofitcalculator.com/vinted-vs-poshmark)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)

Machine-readable **2026 US eBay seller fee tables** (`ebay-us-fees-2026.json`) and a zero-dependency JavaScript reference implementation (`calculator.js`) for calculating tiered Final Value Fees (FVF), buyer sales-tax fee drag, seller performance surcharges, and exact break-even / target listing prices via binary search.

> **Want to run calculations visually in your browser (desktop or mobile, no login)?**  
> Use the full interactive calculator with 4-deal comparison, CSV export, and Store break-even advisor at **[feeprofitcalculator.com](https://feeprofitcalculator.com/)**.

---

## Why This Reference Exists

Naive seller calculators use `minPrice = (cost + fixed + profit) / (1 - 0.136)`, which routinely underprices real US eBay orders by **$1–$4+** because:

1. **Sales Tax & Shipping Fee Base**: eBay US computes Final Value Fees on `itemPrice * qty + buyerShipping + salesTax`. On a **$100** item with **$12** buyer shipping and **7%** tax (**$7.84**), the 13.6% FVF applies to **$119.84** ($16.30) plus **$0.40** fixed = **$16.70** (~16.7% of item price).
2. **Piecewise Category Thresholds & Cliffs**:
   - Standard categories: **13.6%** up to $7,500 (**12.7%** up to $2,500 with Basic+ Store), then **2.35%** above.
   - Authenticated Athletic Shoes (`$150+` cliff): drops to **8.0% flat** (**7.0%** with Basic+ Store) and **$0.00** fixed fee — meaning a **$149** sale can net ~$8.66+ *less* than holding firm at **$150**.
   - Watches: three-tier schedule (**15%** up to $1,000, **6.5%** $1k–$7.5k, **3%** above $7,500).
   - Guitars & Basses (**6.7%**), Computers & Tablets (**7.35%** with Basic+ Store), Trading Cards & Coins (**13.25% / 12.35%**), Books & Media (**15.3%**), Handbags (**15% / 9%**), Jewelry (**15% / 9%**), Bullion (**13.6% / 7%**).
3. **Modifier Scope & Non-Stacking Penalties**:
   - **Top Rated Plus (-10%)** discounts the FVF percentage only—never fixed fees, Promoted Listings ad fees, or the 1.65% international fee.
   - **Below Standard (+6% / +7% after 4 consecutive months)** and **Very High INAD (+5% / +6%)** surcharges do not stack on the same transaction.
   - **Insertion Fee**: $0.35 per listing beyond free monthly allotments (250 No Store / 1,000 Basic Store).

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

// 2. Reverse-solve minimum listing price to clear exactly $25 net profit
const minListPrice = solveUnitPrice(
  { buyerShip: 12, cogs: 38, sellerShip: 11, category: "standard", store: "none", taxRate: 7 },
  (r) => r.netProfit - 25
);
console.log("Minimum listing price:", minListPrice); // 75.04
```

---

## Official Primary Sources (Verified December 7, 2026)

- [eBay US Standard Selling Fees (`id=4822`)](https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees?id=4822)
- [eBay US Store Selling Fees (`id=4809`)](https://www.ebay.com/help/selling/fees-credits-invoices/store-selling-fees?id=4809)
- [Seller Performance Policy — Below Standard (`id=4347`)](https://www.ebay.com/help/policies/selling-policies/seller-performance-policy?id=4347)
- [Service Metrics Policy — Very High INAD (`id=4769`)](https://www.ebay.com/help/policies/selling-policies/seller-performance-policy/service-metrics-policy?id=4769)
- [Handling Payment Disputes — $20 Dispute Fee (`id=4799`)](https://www.ebay.com/help/selling/getting-paid/handling-payment-disputes?id=4799)

---

## Related Guides & Resources

- **Interactive 2026 eBay Fee & Reverse-Price Calculator**: [https://feeprofitcalculator.com/](https://feeprofitcalculator.com/)
- **2026 US Vinted vs. Poshmark (vs. Mercari, Depop & eBay) Seller Fee Comparison**: [https://feeprofitcalculator.com/vinted-vs-poshmark](https://feeprofitcalculator.com/vinted-vs-poshmark)
- **Methodology & Quarterly Fee Audit Policy**: [https://feeprofitcalculator.com/about](https://feeprofitcalculator.com/about)

*Independent open-source reference — not affiliated with eBay Inc., Poshmark, Vinted, Mercari, or Depop.*
