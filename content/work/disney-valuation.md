---
{"title":"Disney DCF Valuation","slug":"disney-valuation","category":"Finance · Valuation","description":"A ten-year FCFF discounted cash flow model and investor memo valuing The Walt Disney Company as of August 2025.","tools":["Excel","FCFF","Sensitivity analysis"],"image":"/images/DIS_FCFF_Projection.png","image_alt":"Disney ten-year free cash flow forecast chart","featured":true,"status":"August 2025","date":"2025-08-22"}
---
## Summary

In August 2025, I built a ten-year free cash flow to the firm (FCFF) valuation model and accompanying investor memorandum for The Walt Disney Company (NYSE: DIS). Using conservative operating and reinvestment assumptions as of **22 August 2025**, the base case estimated an intrinsic value of **$50.55 per share**, well below the **$118.86** market price at the time.

This is a historical valuation exercise from August 2025, not an investment recommendation.

[Read the investor memorandum (PDF)](/documents/DIS-Memo.pdf) · [Download the DCF model (Excel)](/documents/dis_fcffsimpleginzu.xlsx)

## Valuation thesis

Disney has clear strengths across its parks, streaming platforms, and IP catalog, so the main question in the memo wasn't whether Disney is a strong business, but what kind of growth and margin expansion would be required to justify its market valuation. Under conservative reinvestment assumptions and a terminal return on invested capital that converges to the cost of capital, the DCF points to a large gap between modeled intrinsic value and market price.

## Model structure

The Excel workbook includes a ten-year FCFF forecast, a weighted average cost of capital (WACC) build, terminal value calculation, and an enterprise-to-equity value bridge adjusting for cash, debt, minority interests, and employee options. The starting WACC is roughly 10.3%, stepping down to about 8.7% in the terminal period.

<p class="equation"><var>Enterprise value</var> = Σ FCFF<sub>t</sub> / (1 + WACC)<sup>t</sup> + discounted terminal value</p>

<p class="equation"><var>Terminal value</var> = FCFF<sub>n+1</sub> / (WACC<sub>terminal</sub> − g)</p>

## Supporting exhibits

![Enterprise-to-equity valuation bridge](/images/DIS_EV_to_Equity_Bridge.png)

![Ten-year FCFF projection](/images/DIS_FCFF_Projection.png)

![Present-value composition of explicit cash flows and terminal value](/images/DIS_PV_Composition.png)

![Sensitivity of valuation to WACC](/images/DIS_Sensitivity_WACC.png)

## WACC sensitivity

Because terminal value accounts for a large share of total enterprise value, relatively small changes in the discount rate move the per-share estimate noticeably. Below is the WACC sensitivity table from the August 2025 analysis:

| WACC | Value per share | Percentage of $118.86 market reference |
| --- | --- | --- |
| 8.0% | $61.30 | 51.6% |
| 8.5% | $58.75 | 49.5% |
| 9.0% | $56.30 | 47.4% |
| 9.5% | $54.00 | 45.5% |
| 10.0% | $51.70 | 43.5% |

## Limitations

Any DCF is heavily sensitive to its inputs, especially discount rates, terminal growth, reinvestment efficiency, and how long a company can earn excess returns. The broader scenarios in the PDF memo vary multiple assumptions at once, so they shouldn't be compared one-for-one with the single-variable WACC table above. Updating this valuation today would require newer financial filings and revised operating assumptions.

## Files

- [Investor memorandum (PDF)](/documents/DIS-Memo.pdf)
- [FCFF model (Excel)](/documents/dis_fcffsimpleginzu.xlsx)
