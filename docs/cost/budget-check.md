# Phase 1 Budget Reality Check: 3-Unit Apartment, Rodriguez (Montalban), Rizal

Prepared by: cost-estimator (quantity surveyor) | Date: 2026-12-01 | Status: **parametric estimate. There are no drawings yet, so expect ±20–25% accuracy.**

Files in this folder:
- `budget-check.xlsx`: Summary, BOQ (with a blank column for comparing contractor quotes), By trade, Phases, Soft costs, Unit prices, Value engineering
- `budget-check-boq.csv`: the line-by-line BOQ (low / likely / high unit rates) for comparing quotes
- `budget_model.py`: the model that produces both files. Change any quantity or price and run `python budget_model.py` again.

---

## 0. Headline

| | Low | **Likely** | High |
|---|---|---|---|
| Full building, general contractor (incl. soft costs + 10% contingency) | ₱2.35M | **₱3.11M** | ₱4.66M |
| Full building, pakyaw (labor-only) + owner-bought materials | ₱2.21M | **₱2.91M** | ₱3.90M |
| Cost per sqm of floor area (120 sqm), GC / pakyaw | ₱19.6k / ₱18.4k | **₱25.9k / ₱24.3k** | ₱38.8k / ₱32.5k |
| Cost per unit (÷3), GC / pakyaw | ₱0.78M / ₱0.74M | **₱1.04M / ₱0.97M** | ₱1.55M / ₱1.30M |
| **Gap against the ₱1.3M budget (likely)** | | **₱1.6M–₱1.8M short** | |

**What ₱1.3M buys:** survey, soil test, design and permits, plus about 90% of the full structural frame (foundations, columns, 2F slab, stair, roof beams). The roof is not reached. No unit is rentable.
**Cheapest route to rent income ("Lean ground-floor-first"):** build the full 2-storey-ready foundation, the ground-floor frame and the 2F slab (used as a temporary roof), then finish Unit A semi-finished. Cost: **₱1.25M low / ₱1.65M likely / ₱2.22M high** (pakyaw). ₱1.3M is enough **only if quotes come in near the low case**. At likely prices it is about **₱350k short**.

---

## 1. Current material and labor prices (Rizal / Metro Manila, 2026)

All web sources were accessed 2026-12-01. No official 2026 DPWH/DTI item-level list for NCR came up. PSA indices show NCR construction material retail prices up only about 1.2–1.3% year on year (Feb–Mar 2026), so mid-2026 vendor lists are still valid with a small upward adjustment. **Get 2–3 written supplier quotes in Rodriguez before ordering.**

| Item | Unit | Low | **Likely (used)** | High | Source / date |
|---|---|---|---|---|---|
| Portland cement, 40 kg | bag | 250 | **275** | 300 | MM price list ₱240–280 (25 Feb 2026); Concreat/DMCI phased hikes of about ₱30/bag in 2026, further ₱28–40 being weighed (BusinessWorld 30 Mar 2026) |
| Rebar 10 mm × 6 m | pc | 160 | **180** | 200 | MM price list Feb 2026; AEDO 2026 (₱175) |
| Rebar 12 mm × 6 m | pc | 218 | **245** | 280 | same (AEDO ₱218; MM ₱230–280) |
| Rebar 16 mm × 6 m | pc | 355 | **420** | 480 | same (AEDO ₱355; MM ₱400–480) |
| Rebar average incl. tie wire + 5% waste | kg | 42 | **47** | 55 | derived from per-piece prices and PNS 49 unit mass |
| CHB 4" | pc | 12 | **15** | 18 | MM price list Feb 2026 |
| CHB 6" | pc | 15 | **19** | 22 | MM price list Feb 2026 |
| Washed sand | m³ | 800 | **1,000** | 1,300 | MM list ₱800–1,200. Montalban is a quarry area, so take the low-to-mid end if you buy at the source |
| Gravel ¾" | m³ | 1,000 | **1,200** | 1,500 | MM list ₱1,000–1,500 |
| Site-mixed Class A concrete (materials only; 9.5 bags + 0.5 m³ sand + 1.0 m³ gravel) | m³ | 3,775 | **4,312** | 5,000 | computed |
| Ready-mix 3,000 psi (21 MPa), 28-day | m³ | 4,500 | **4,800** | 5,700 | AEDO 2026; undated supplier sheets ₱4,540–4,700. Add about ₱1,000/m³ under-load charge below 5 m³, and ₱8–15k pump per pour |
| Pre-painted long-span 0.4 mm (rib) | lm | 400 | **450** | 520 | supplier list about ₱410/lm (undated); AEDO 2026 ₱480–620/sqm installed |
| Floor tile 60×60 ceramic/porcelain | sqm | 350 | **520** | 650 | Wilcon online listings (Dec 2026: ₱740–1,080 per box of 4); AEDO 2026 ₱350–600/sqm |
| Plywood ½" 4×8 | sheet | 450 | **600** | 700 | MM list Feb 2026 |
| Latex paint | gal | 300 | **450** | 600 | MM list Feb 2026 |
| **Mason / carpenter** | day | 750 | **900** | 1,100 | AEDO labor rates (26 Aug 2026): provincial ₱650–900, MM ₱800–1,200 |
| **Steelman** | day | 800 | **1,000** | 1,200 | same |
| **Helper** | day | 600 | **650** | 700 | same. NCR minimum wage reported as ₱755/day (Jul 2026), so Rizal helpers will push toward ₱650–700 |
| Pakyaw: CHB laying / plaster / tile / concrete | sqm, m³ | 200 / 90 / 350 / 1,500 | **300 / 140 / 450 / 2,000** | 400 / 200 / 600 / 2,500 | same |

**Ready-mix or site-mixed:** for the 2F slab and beams (about 11 m³ in one pour), ready-mix with a pump comes to roughly ₱5,600–6,500/m³ placed. Site-mixed plus pakyaw labor comes to about ₱6,300/m³. **The costs are about the same, and ready-mix gives reliable strength (f'c) for a near-fault building.** Recommendation: ready-mix for the suspended slab and beams; site-mixed for footings, columns and small pours.

---

## 2. Rough cost of the full building by trade

**Basis:** 120 sqm gross (2 × 60 sqm). Near-fault RC frame with about 12 columns of 300×300 and 1.2 m footings: **45.9 m³ concrete (0.38 m³/sqm), about 4,540 kg rebar (about 99 kg/m³ average)**, 310 sqm formwork, 164 sqm 6" CHB plus 118 sqm 4" CHB, 540 sqm plaster, 70 sqm roof, 3 toilets, 3 kitchenettes, 4 electric and 4 water meters.

Labor uses 2026 pakyaw unit rates. It comes to **about 46% of materials** (44–48%), above the old 30–40% rule of thumb, because 2026 wages are higher and the scope is labor-heavy (CHB and plaster).

### Direct cost by trade (materials + labor, before markups)
| Trade | Low | **Likely** | High | Share |
|---|---|---|---|---|
| 01 General requirements (temp facilities, tools, utilities, hauling) | 54,000 | **82,000** | 117,000 | 3.7% |
| 02 Earthworks | 37,400 | **48,100** | 63,700 | 2.2% |
| 03 Concrete (45.9 m³) | 242,300 | **289,900** | 344,500 | 13.0% |
| 04 Rebar (4,544 kg) | 227,200 | **259,000** | 309,000 | 11.6% |
| 05 Formwork | 102,300 | **139,500** | 179,800 | 6.3% |
| 06 Masonry + plaster | 298,800 | **368,200** | 454,500 | 16.5% |
| 07 Roofing (long-span, steel framing, gutter, insulation) | 77,000 | **94,200** | 119,000 | 4.2% |
| 08 Ceiling (2F only) | 29,200 | **35,800** | 44,000 | 1.6% |
| 09 Doors & windows (incl. garage gate, grills, railing) | 128,100 | **162,400** | 210,500 | 7.3% |
| 10 Finishes (screed, tiles, counters) | 157,000 | **205,700** | 263,900 | 9.2% |
| 11 Painting | 86,000 | **118,000** | 166,000 | 5.3% |
| 12 Plumbing & sanitary (incl. septic tank, garage stub-outs) | 173,700 | **229,000** | 313,500 | 10.3% |
| 13 Electrical (meter bank, 3 unit panels, common) | 128,000 | **170,000** | 229,000 | 7.6% |
| 14 Fire & life safety (smoke detectors, extinguishers, emergency lights) | 10,000 | **12,600** | 16,800 | 0.6% |
| 15 Site works (apron, drainage tie-in) | 8,000 | **12,000** | 18,000 | 0.5% |
| **Direct cost** | **1,759,000** | **2,226,300** | **2,849,100** | |

### Roll-up
| | GC Low | **GC Likely** | GC High | Pakyaw Low | **Pakyaw Likely** | Pakyaw High |
|---|---|---|---|---|---|---|
| Direct (materials + labor) | 1,758,966 | 2,226,258 | 2,849,143 | 1,758,966 | 2,226,258 | 2,849,143 |
| Contractor OH&P (12 / 15 / 20%) | 211,076 | 333,939 | 569,829 | – | – | – |
| Owner-side waste, pilferage, foreman (5 / 7 / 10%) | – | – | – | 87,948 | 155,838 | 284,914 |
| VAT 12% (only if the contractor is VAT-registered; high case) | – | – | 410,277 | – | – | – |
| Contingency 10% | 197,004 | 256,020 | 382,925 | 184,691 | 238,210 | 313,406 |
| **Construction total** | 2,167,046 | **2,816,216** | 4,212,173 | 2,031,606 | **2,620,306** | 3,447,463 |
| Soft costs (below) | 182,000 | **292,000** | 449,000 | 182,000 | **292,000** | 449,000 |
| **GRAND TOTAL** | **2,349,046** | **3,108,216** | **4,661,173** | **2,213,606** | **2,912,306** | **3,896,463** |
| per sqm (120) | 19,575 | **25,902** | 38,843 | 18,447 | **24,269** | 32,471 |

This agrees with published 2026 economy rates of ₱20,000–26,000/sqm for construction only (AEDO), and with the brief's ₱25–35k/sqm rule.

### Soft costs
| Item | Low | **Likely** | High |
|---|---|---|---|
| Relocation survey (geodetic engineer) | 12,000 | **18,000** | 25,000 |
| Soil investigation: 1–2 boreholes with SPT, or test pits + DCP. **Do not skip (fault zone).** | 25,000 | **40,000** | 70,000 |
| Design + signed/sealed plans (Architectural, Structural with calcs, Electrical, Sanitary/Plumbing) | 50,000 | **80,000** | 130,000 |
| Building permit + ancillary permits, locational/zoning, barangay, BFP FSEC | 25,000 | **40,000** | 60,000 |
| Engineer's periodic site inspection / logbook | 20,000 | **40,000** | 60,000 |
| Occupancy permit + FSIC | 5,000 | **8,000** | 12,000 |
| Meralco ×4 meters (deposits, inspection/CEI, service drop) | 20,000 | **30,000** | 40,000 |
| Manila Water ×4 meters (application, deposit, tapping) | 20,000 | **28,000** | 40,000 |
| Notarization, documents, transport, misc. | 5,000 | **8,000** | 12,000 |
| **Total** | **182,000** | **292,000** | **449,000** |

The utility connection figures are planning allowances. Current Meralco and Manila Water fee schedules were not found online, so confirm at the Meralco Rodriguez business center and the Manila Water Rodriguez office.

---

## 3. What ₱1.3M actually buys: phased build-up

### Option A: build the whole 2-storey shell first (cumulative, ₱)
| Phase | Pakyaw likely | **Cumulative pakyaw** (low / likely / high) | GC cumulative likely |
|---|---|---|---|
| P0 Survey, soil test, design, permits | 186,000 | 117k / **186k** / 297k | 186k |
| P1 Foundations, full RC frame, 2F slab, stair, roof | 1,209,547 | 1.06M / **1.40M** / 1.86M | 1.48M |
| P2 CHB walls, plaster, doors/windows, MEP rough-in, screed | 938,763 | 1.79M / **2.33M** / 3.10M | 2.49M |
| P3A Finish Unit A + common areas + occupancy | 265,560 | 1.98M / **2.60M** / 3.47M | 2.77M |
| P3B Finish Unit B | 156,217 | 2.10M / **2.76M** / 3.68M | 2.94M |
| P3C Finish Unit C | 156,217 | 2.21M / **2.91M** / 3.90M | 3.11M |

**₱1.3M line: inside P1.** At likely prices the money runs out after the 2F slab and roof beams, before or during the roofing. You would have a bare frame with no walls, no income, and exposed steel rusting while you save up. **Not recommended.**

### Option B: Lean ground-floor-first (2F built later)
Design and permit the **full 2-storey building now**. Then build:
- **all** foundations and the slab on grade, sized for 2 storeys
- the septic tank and the underground plumbing
- the GF columns, the 2F beams and the 2F slab, waterproofed and sloped to act as a temporary roof
- the GF walls, and Unit A finished to a semi-finished standard: plain-cement floors, tiles only at the toilet floor and shower walls, no bedroom door, 1 kitchen counter, primer + 1 coat of paint
- a temporary garage gate
- Meralco and Manila Water meters for Unit A plus a house meter only

The column starter bars for 2F are left protruding at full lap length and protected (cement slurry or epoxy coating, capped).

| Stage (pakyaw) | Low | **Likely** | High |
|---|---|---|---|
| P0 design, permits, soil, survey | 117k | **186k** | 297k |
| GF structure + 2F slab as roof (cumulative) | 0.82M | **1.09M** | 1.47M |
| + GF walls, openings, MEP rough-in (cumulative) | 1.15M | **1.51M** | 2.02M |
| + Unit A semi-finish, meters, occupancy (**total**) | **1.24M** | **1.65M** | **2.22M** |
| Same plan with a general contractor | 1.32M | 1.75M | 2.62M |
| Plus garage converted to a micro-studio now (pakyaw) | +90k | +120k | +160k |

**₱1.3M line:** it covers the whole plan in the low case, with about ₱50k to spare. In the likely case it runs out partway through the GF walls and MEP, about **₱350k short** of a rentable Unit A. About ₱150k of that ₱1.65M is contingency, so if nothing goes wrong the plan is about ₱1.50M, still about ₱200k over.

**Completing 2F later (Units B and C plus the roof):** about ₱2.91M − ₱1.65M ≈ **₱1.26M, plus about 5% for a second mobilization ≈ ₱1.3–1.4M** at today's prices.

---

## 4. Cost-cutting options, ranked by savings (likely, ₱)

| # | Option | Saves | Trade-off | Safety |
|---|---|---|---|---|
| 1 | **Pakyaw (labor-only), owner buys materials** direct from Montalban/Rodriguez suppliers (cement and steel from distributors in bulk, aggregates from the quarry) | **~196,000** (full building) | Owner handles purchasing, deliveries, stockroom and theft control; no single-point warranty; needs a trusted foreman plus engineer inspections | SAFE |
| 2 | **Two units on 2F merged into one 2BR** (2 units total: 2 toilets, 2 kitchens, 2 meter sets) | **~168,000** | Lose one rent (3 × ₱5,750 becomes 1 × ₱5,750 + 1 × ₱8,500–10,000; NOI about equal per the roi model); a vacancy hurts more | SAFE |
| 3 | **Semi-finished turnover:** steel-troweled, sealed plain-cement floors; tiles only on toilet floors and shower walls | **~142,000** | Rent about ₱500–1,000/month lower per unit; tile later at about ₱1,050/sqm | SAFE |
| 4 | **Reduced painting:** exterior only on road and alley faces; interior primer + 1 coat | **~49,000** | Repaint every 2–3 years | SAFE |
| 5 | **No ceiling on 2F:** exposed painted purlins over foil or bubble insulation | **~45,000** | Hotter, noisy in rain; ceiling can be added later | SAFE |
| 6 | **Sub-meters** for Units B and C instead of separate Meralco and Manila Water accounts | **~37,000** | Owner reads meters and bills tenants, which invites disputes; goes against the owner's decision; upgrade later | SAFE |
| 7 | **Defer garage gate** (temporary GI/plywood gate) | **~22,000** | Less secure; a gate may never be needed if the garage becomes a studio | SAFE |
| 8 | Cheaper roofing (0.3 mm corrugated GI instead of 0.4 mm long-span) | ~12,000 | Rusts and leaks sooner, noisier. **Poor value, not recommended** | SAFE (poor value) |
| 9 | Soft-cost shopping: one licensed firm for all 4 disciplines; low-end survey | ~70,000 | Check licences (PRC IDs) and that structural calcs follow NSCP 2015 near-fault provisions | SAFE if licensed |
| 10 | Fewer toilets (shared CR between units) | – | Not viable: small-family tenants expect their own CR; rent and occupancy problems. See option 2 instead | Not recommended |
| ✗ | **Smaller or fewer bars, lower concrete class (Class B), smaller or shallower footings, skipping the soil test or engineer inspections, unstamped "local" rebar** | 0 | **West Valley Fault: collapse risk, permit and occupancy refusal. NEVER CUT.** | **UNSAFE** |
| ✗ | Removing the 2F slab over the garage, or a timber floor over the garage | 0 | Loses fire separation (brief risk #4) and diaphragm action; worsens the soft storey | **UNSAFE** |
| ✗ | Hollow-block "columns" or skipping 6" CHB on firewalls, or no vertical bars in CHB | 0 | Masonry failure in an earthquake; no fire rating at the boundary | **UNSAFE** |

Options 1 + 2 + 3 + 4 + 5 together bring the **full** building from about ₱3.1M (GC likely) to roughly **₱2.5M**. That is still about twice the budget. **No safe combination of cuts builds all 3 units for ₱1.3M.**

---

## 5. Best realistic plan for rent income with ₱1.3M

**Recommended: Lean ground-floor-first under pakyaw, with a hard decision gate before any digging.**

1. **Spend about ₱120–190k first on P0 only:** relocation survey, soil test, and a full 2-storey design permitted as one building with phased construction. The structural engineer designs the GF for the later 2F (starter bars, slab as temporary roof).
2. **Decision gate:** with signed plans, get **3 pakyaw labor quotes plus 2 material quotes** using the BOQ sheet in `budget-check.xlsx`. Go ahead only if the Lean GF-first total quotes at **₱1.15M or less**, which leaves about ₱150k (12%) of the ₱1.3M as a real contingency.
3. **If quotes land at "likely" (about ₱1.5–1.65M),** choose one of these in order:
   - (a) Cut Unit A to "bare but legal": no garage gate, only one bedroom partition, paint later. This saves about ₱40–60k.
   - (b) Stop after the GF structure with the 2F slab as roof and the walls enclosed (about ₱1.3M). Rent the garage bay as parking to a neighbour (about ₱1,000/month) and finish Unit A when about ₱200–350k more is saved.
   - (c) Ask the owner whether a ₱300–400k top-up or loan is possible. Unit A rent (about ₱5,750/month) pays it back in about 5–6 years; roi-analyst to confirm.
4. **Income if it works:** Unit A at about ₱5,000–6,000/month (semi-finished), plus garage parking at about ₱1,000/month, or a garage micro-studio at about ₱4,000/month for about ₱120k more.
5. **Do not** build the full 2-storey frame first (Option A). It uses the whole ₱1.3M and earns nothing.

Unit A rent alone cannot fund the 2F (about ₱1.3–1.4M) in a reasonable time (more than 15 years). The 2F stage will need new capital or financing; roi-analyst to model this.

---

## Sources (accessed 2026-12-01)
- [Metro Manila construction materials price list, 25 Feb 2026](https://metro-manila-leads.vercel.app/blog/construction-materials-price-list-philippines): cement, rebar, CHB, sand, gravel, plywood, paint
- [AEDO: Cement price per bag Philippines 2026](https://aedoconstruction.com/blog/cement-price-per-bag-philippines-2026/)
- [BusinessWorld 30 Mar 2026: Concreat raises cement prices in phases](https://www.bworldonline.com/corporate/2026/03/30/739359/concreat-raises-cement-prices-in-phases-amid-higher-costs)
- [AEDO: Steel rebar price Philippines 2026](https://aedoconstruction.com/blog/steel-rebar-price-philippines-2026/)
- [AEDO: Ready-mix concrete price Philippines 2026](https://aedoconstruction.com/blog/ready-mix-concrete-price-philippines-2026/)
- [AEDO: Construction labor rates Philippines 2026 (26 Aug 2026)](https://aedoconstruction.com/blog/construction-labor-rates-philippines-2026/)
- [AEDO: Roofing cost per sqm 2026](https://aedoconstruction.com/blog/roofing-cost-per-sqm-philippines-2026/); [theprojectestimate.com roofing list](https://www.theprojectestimate.com/?p=1785)
- [AEDO: Tile & painting cost per sqm 2026](https://aedoconstruction.com/blog/tile-painting-cost-per-sqm-philippines-2026/); [Wilcon tile listings](https://shop.wilcon.com.ph/matte-floor-tile-280000000119.html)
- [AEDO: House construction cost Philippines 2026](https://aedoconstruction.com/blog/house-construction-cost-philippines-2026/)
- [Daily Tribune 13 Apr 2026: NCR construction material prices edge up (PSA CMRPI)](https://tribune.net.ph/2026/04/13/ncr-construction-material-prices-edge-up)

Most 2026 figures come from contractor blogs and vendor listings, not official DPWH or DTI data. They are good enough for a budget check, not for contracting.

---

## Assumptions
- 120 sqm gross floor area (2 × 60 sqm, full lot coverage); 70 sqm sloped roof with no overhang past the lot lines; pitched long-span roof (no roof deck).
- Structural quantities are parametric:
  - 12 columns of 300×300 and 12 footings of 1.2×1.2×0.35 m
  - 47 m of tie beams, a 125 mm 2F slab, an RC stair
  - rebar by element at 25–180 kg/m³
  - site-mixed Class A (f'c 21 MPa)

  The structural engineer may raise column sizes or f'c for near-fault factors, adding perhaps ₱50–150k.
- Economy finish. 60×60 ceramic tiles in units and toilets, plain cement in the garage, latex paint, aluminum windows, PVC toilet doors, 2F fiber-cement ceiling, painted slab soffit for the GF ceiling.
- No water tank or pump (Manila Water is reliable, per the brief). There is a septic tank (no sewer assumed) under the garage slab. 4 electric meters (3 units + house) and 4 water meters.
- Labor at Rizal 2026 pakyaw unit rates. The GC adds 12–20% OH&P. VAT applies only in the high case. Pakyaw adds 5–10% owner-side waste and foreman cost.
- 10% contingency on construction, none on soft costs. No escalation beyond Dec 2026 prices. Land, furniture, appliances, financing and real property tax are excluded.
- The owner's ₱1.3M is treated as all-in, soft costs included.

## Open questions
1. Is the ₱1.3M cash on hand or released in tranches? This decides whether ground-floor-first can be staged.
2. Can the owner find a ₱300–400k top-up or loan if quotes come in at likely prices? (The brief says no; please confirm.)
3. Would the owner accept 2 units (GF + one 2F 2BR) instead of 3? Would he rent the garage now instead of parking his car?
4. Would the owner accept sub-meters for Units B and C at first?
5. Back (north) boundary: firewall or not? This affects windows and CHB thickness.
6. The soil test result and fault distance could change the footing sizes (the biggest swing item in P1).
7. Is a Meralco service pole needed at the lot? (A new pole can add ₱15–30k.)

## Hand-offs to other agents
- **roi-analyst:**
  - Full building ₱2.91M (pakyaw likely) / ₱3.11M (GC likely), range ₱2.21–4.66M. Per unit ₱0.97–1.04M likely.
  - Lean GF-first (Unit A only) ₱1.25M / ₱1.65M / ₱2.22M; 2F completion later ₱1.3–1.4M.
  - Please model: Unit A semi-finished at about ₱5–6k/month, garage parking at ₱1k/month, garage studio at +₱120k; payback on a ₱300–400k top-up; how 2F could be financed.
- **structural-engineer:**
  - Confirm the column/footing grid and sizes against the 45.9 m³ / 4,540 kg assumption.
  - Design for phased construction: 2F slab as temporary roof, protected starter bars, lap lengths.
  - Specify ready-mix for the suspended slab.
  - Do not reduce structure to meet the budget.
- **architect:**
  - Option layouts for (a) 3 units and (b) 2 units (GF + one 2F 2BR).
  - Unit A must work on its own: its own entry, toilet and kitchen, and no need for the stair.
  - Keep wet areas stacked above the septic and garage stub-outs.
- **site-geotech:** a low-cost soil investigation scope (₱25–40k) adequate for the near-fault design; fault distance from FaultFinder.
- **mep-engineer:**
  - Meter bank sized for 4+4 meters but installed in stages.
  - Confirm current Meralco and Manila Water per-meter fees and whether a service pole is needed.
  - Septic tank sizing.
- **compliance / permits:** check whether Rodriguez will permit phased construction of a 2-storey building, and whether it will give a partial occupancy permit for the GF only.
- **Owner:** answer the open questions above. Don't break ground until the P0 design and the decision gate (quotes at ₱1.15M or less) are done.
