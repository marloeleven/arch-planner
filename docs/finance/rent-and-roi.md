# Rent and ROI — 3-Unit Apartment, Rodriguez (Montalban), Rizal

> Phase 1 (site and feasibility). Prepared 2026-12-01 by roi-analyst.
> **This is analysis, not personal financial advice.** The figures are ranges built from thin public listing data. Check them on the ground (tarpaulin "For Rent" signs, local Facebook groups, barangay word of mouth) before making any decision.
> Model: `docs/finance/roi_model.py` → `docs/finance/rent-and-roi-model.csv` (opens in Excel). Edit the assumptions at the top of the script and re-run it.

## Bottom line
1. **Likely rent for a new ~25–28 sqm unit with its own meters: ₱5,500–6,000/month** (low ₱4,500, high ₱7,000). Three units bring in about ₱207k/yr gross and **~₱143k/yr net** after vacancy, opex and tax.
2. **₱1.3M will not build 3 rentable units.** At a realistic full cost of ₱3.0–4.0M, the building gives a **net yield of 3.6–4.8%** and a **simple payback of ~21–28 years**. That return is at or below Pag-IBIG MP2 savings (about 6–7% tax-free in recent years). The project makes sense only if the build cost is pushed toward ₱2.5–3.0M (pakyaw labour, owner-bought materials, bare finish) or if the owner values the building as a long-term asset on land they already own.
3. **A phased build works only with outside money.** If ₱1.3M finishes the ground-floor structure plus Unit A, Unit A's rent alone (~₱44k/yr net) takes **27–57 years** to pay for the 2F. With extra savings of ₱100–200k/yr from the owner, it takes **5–17 years**.
4. **Garage conversion is the best small investment in the project.** A micro-studio costs ₱100–150k and pays back in about **3–4 years**.

---

## 1. Rent comps
Searched 2026-12-01: Lamudi, Dot Property, waa2.ph, OnePropertee, RentScout and listing aggregators. Rentpad and Lamudi apartment pages blocked automated access (HTTP 403). Facebook Marketplace could not be searched directly. **Formal listings for small apartments in Rodriguez are scarce.** Most small-unit rentals here are advertised on tarpaulins, in Facebook groups and by word of mouth, so this comp set is thin (14 usable comps, several undated).

| # | Source | Location | Type | Area | Rent ₱/mo | Date |
|---|---|---|---|---|---|---|
| 1 | Aggregator snippet | Villa San Isidro, San Jose, Rodriguez | **New apartment 1BR/1CR, max 5 pax** | n/a | **6,000** | undated (best direct comp) |
| 2 | waa2.ph | San Isidro, Rodriguez | House, 2 rooms | n/a | 7,000 | undated |
| 3 | waa2.ph | Rizal (near Rodriguez) | House 2BR | 50 | 10,600 | undated |
| 4 | Lamudi / Dot Property | Manggahan (Lamar Subd.), Rodriguez | House 2BR | 49.5 | 9,500 | live Dec 2026 |
| 5 | Lamudi / Dot Property | Manggahan, Rodriguez | House 2BR, corner | 52 | 11,000 | live Dec 2026 |
| 6 | Lamudi / Dot Property | San Jose, Rodriguez | House 2BR | 52 | 11,000 | live Dec 2026 |
| 7 | OnePropertee | Rodriguez/Montalban | House 1BR | n/a | 8,000 | Jun 2025 |
| 8 | OnePropertee | Rodriguez/Montalban | Rowhouse 2BR | n/a | 10,000 | Jun 2025 |
| 9 | RentScout | Guitnang Bayan 1, San Mateo | 1BR + motorcycle parking | n/a | 7,500 | 2026 |
| 10 | RentScout | San Mateo | 1BR condo | n/a | 7,500 | 2026 |
| 11 | RentScout | Eastern View Park, San Mateo | Apartment | n/a | 8,000 | last seen Aug |
| 12 | RentScout | Banaba, San Mateo | Room + kitchen + bath | n/a | 5,000 | 2026 |
| 13 | RentScout | San Mateo | Studio apartment | n/a | 3,000 | 2026 |
| 14 | OnePropertee | San Jose del Monte, Bulacan (similar urban fringe) | Studio | 28 | 4,500 | Nov 2026 |

Excluded as outliers or mislabelled: ₱29–45k "1BR/2BR" Rodriguez listings, which are probably sale prices or furnished resort units, and FazWaz's Rizal 1BR average of ₱35,700, which is skewed by Antipolo and Cainta condos. No priced listings turned up for Burgos or Kasiglahan. Kasiglahan is a socialised-housing area, so expect rents at the low end there.

**Rent estimate per unit (unfurnished; tenant pays own Meralco and Manila Water):**

| Unit | Low | Likely | High |
|---|---|---|---|
| ~25–28 sqm (1BR or partitioned studio) | ₱4,500 | **₱5,500–6,000** (model uses ₱5,750) | ₱7,000 |
| ~40 sqm 2BR | ₱7,500 | **₱8,000–9,000** (model ₱8,500) | ₱10,000 |
| Garage micro-studio ~15–16 sqm | ₱3,500 | ₱4,000 | ₱4,500 |

What pushes rent toward the high end: a brand-new building, separate meters (tenants strongly prefer them because they avoid landlord mark-ups), a real bedroom door, a window on the alley for cross-ventilation, a never-flooded location, walking distance to a jeepney or tricycle route, and room to park a motorcycle.

## 2. Unit mix: 3 × 25 sqm vs 2 × 40 sqm

| Mix | Gross/yr | Vacancy | NOI after tax/yr | Demand and risk |
|---|---|---|---|---|
| **3 × 25 sqm** | ₱207k | 8% | **₱143k** | Largest tenant pool: couples and families with 1–2 small children, minimum-wage and BPO workers. A ₱5–6k rent is the sweet spot for the area. Vacancy risk is spread: one empty unit costs 33% of income |
| 2 × 40 sqm | ₱204k | 10% | ₱137k | Fits families with 2–3 children. At ₱8–9k it competes with 2BR rowhouses at ₱9.5–11k that have their own door and yard. One empty unit costs 50% of income. Build cost is about 5–8% lower (1 fewer kitchen, CR and meter set) |
| 3 × 25 + garage studio (later) | ₱255k | 9% | ₱178k | Best total income once the owner gives up the parking |

**Verdict:** income is about the same either way, but **3 × 25 sqm has lower risk and matches the brief.** Two larger units would make sense only if the cost-estimator shows real savings and the architect cannot fit a workable 1BR into 25 sqm. A hybrid also works: Unit A plus the converted garage later becomes a ~42 sqm 2BR (see §3).

## 3. Value of the garage
| Option | Added rent | Added net/yr | Cost | Payback |
|---|---|---|---|---|
| Rent the slot to a neighbour (while the owner doesn't need it) | ~₱1,000/mo (₱500–1,500) | ~₱9k | ₱0 | immediate |
| Merge into Unit A as a 2nd bedroom (~42 sqm 2BR) | +₱1,500–2,500/mo | ~₱18k | ₱50–90k | 3–5 yrs |
| **Separate micro-studio** (own CR, sink and meters) | ₱3,500–4,500/mo | ~₱37k | ₱100–150k | **3–4 yrs** |

Converting is worth it **only if the provisions are built in now**: a CR stub-out and floor drain, a sewer line, a spare meter slot in the meter bank, a lintel sized for a window and door to replace the garage door, and a slab at habitable level. Each of these costs a few thousand pesos now but saves ₱30–60k of breaking and re-doing later. Note that the owner's own parking also has a value of about ₱1,000/month in what they would otherwise pay elsewhere.

## 4. Operating costs (3 × 25 sqm, likely rent)
| Item | ₱/yr | Basis |
|---|---|---|
| Gross potential rent | 207,000 | 3 × ₱5,750 × 12 |
| Vacancy allowance | −16,560 | 8% (~1 month per unit per year, covering turnover and repairs) |
| Real property tax (land + building) | −12,000 (range 6–18k) | Basic RPT 1% + SEF 1% = 2% of assessed value. Assessed value = assessor's market value × assessment level (residential buildings ~0–35% depending on value bracket). Confirm with the Rodriguez Municipal Assessor after the building is declared. RA 12001 (RPVARA, 2024) is rolling out updated schedules of values, so expect increases |
| Common/house meter | −5,400 | ₱300–600/mo for stair and hall lights, doorbell, CCTV |
| Maintenance reserve | −14,490 | 7% of gross: repainting every 4–5 yrs, plumbing, roof sealant, cleaning between tenants |
| Insurance | 0 (optional ₱3–6k) | Fire policy recommended once fully built |
| Management | 0 | Owner self-manages (lives nearby). A caretaker would cost 5–10% of rent |
| Income tax | −15,235 | See BIR note |
| **Net after tax** | **~143,000** | ~69% of gross |

**BIR basics (verify with a CPA or the RDO):**
- Rental income is taxable. Register as a lessor with the BIR RDO covering Rodriguez (Form 1901), register books, and issue BIR-registered invoices. Since RA 11976 (Ease of Paying Taxes, 2024), "invoices" replace official receipts and the ₱500 annual registration fee is abolished.
- **Income tax:** either the 8% flat rate on gross receipts or graduated rates with the 40% optional standard deduction (OSD). A *pure* lessor gets the first ₱250k exempt under the 8% option, so at ~₱207k gross they would owe ~₱0. A **mixed-income earner** (also employed) does not get that exemption, so 8% of gross applies (~₱15–17k/yr, the figure used in the model). Graduated rates + OSD can come out lower depending on other income.
- **VAT:** a residential lease of ≤ ₱15,000/unit/month is VAT-exempt. Below ₱3M gross receipts there is no percentage tax if the 8% option is chosen (otherwise 3% percentage tax).
- Quarterly returns (1701Q) and an annual return (1701/1701A) are required. A barangay clearance and a Rodriguez mayor's/business permit for leasing are usually required too.
- RA 9653 (Rent Control) covers residential units up to ~₱10,000/month in Rizal. Annual increases are capped (the HSAC sets the cap, recently 0–4%), and the law limits deposits to 1 month's advance + 2 months' deposit. Plan rent escalation within that cap.

## 5. Returns
Land is excluded (the owner already holds it). Simple payback = cost ÷ net after tax, with no escalation and no financing.

| Total project cost | Gross yield (low / likely / high rent) | Net yield (likely) | Payback yrs (likely; range) |
|---|---|---|---|
| ₱1.3M *(theoretical: not expected to build 3 finished units)* | 12.5% / 15.9% / 19.4% | 11.0% | 9 (7–12) |
| **₱3.0M** | 5.4% / 6.9% / 8.4% | **4.8%** | **21 (17–28)** |
| **₱4.0M** | 4.0% / 5.2% / 6.3% | **3.6%** | **28 (22–37)** |

For comparison, Pag-IBIG MP2 has paid about 6–7%/yr tax-free in recent years, and bank time deposits pay ~4–6% gross. At ₱3–4M, the apartment's cash return is roughly equal to or worse than those options. The upside comes from long-term rent escalation (+0–4%/yr), the building's value on the owner's land, and the option to sell later (limited by the no-setback deviation). **Each ₱500k cut from the build cost adds about 0.7–1.0 points of net yield.**

### 5b. Phased scenario
Assumption: ₱1.3M pays for the ground-floor structure (designed for the 2F load) + Unit A finished + garage, with the 2F slab waterproofed as a temporary roof. The cost-estimator must confirm this is achievable; it is tight even with pakyaw labour. Unit A alone nets about **₱44k/yr**.

| Remaining cost to build 2F (Units B + C) | Rent only | + ₱100k/yr owner savings | + ₱200k/yr owner savings |
|---|---|---|---|
| ₱1.2M (optimistic, pakyaw, bare finish) | 27 yrs | 8 yrs | 5 yrs |
| ₱1.7M (total project ₱3.0M) | 39 yrs | 12 yrs | 7 yrs |
| ₱2.5–2.7M (total ₱3.8–4.0M) | 57 yrs | 17 yrs | 10 yrs |

Once the 2F units are renting, the garage studio (~₱125k) is funded from rent in **under 1 year**.
Converting the garage early (owner parks elsewhere) gives 2 rentals on the ground floor at ~₱9.75k/mo and cuts the "rent only" times by about 40%, but it is still decades without outside money.
**Conclusion: rent from 1 unit cannot realistically fund the rest.** The phased plan works only if the owner can add savings each year, take a loan, or accept a much smaller final scope (e.g. ground floor only = Unit A + garage studio).

**Loan alternative** (illustrative; Pag-IBIG housing loans are generally for the borrower's own residence, so eligibility for a pure rental building is doubtful; banks charge ~8–10%):

| Borrow | Rate / term | Amortisation/mo | 3-unit net/mo | Cash flow/mo |
|---|---|---|---|---|
| ₱1.7M | 6.25% / 25 yrs | ₱11.2k | ₱11.9k | **+₱0.7k** |
| ₱1.7M | 6.25% / 15 yrs | ₱14.6k | ₱11.9k | −₱2.6k |
| ₱1.7M | 9% / 15 yrs | ₱17.2k | ₱11.9k | −₱5.3k |
| ₱2.7M | 6.25% / 25 yrs | ₱17.8k | ₱11.9k | −₱5.9k |

At best the loan breaks even. It conflicts with the brief's "no more money" rule and adds risk during any vacancy.

## 6. Sensitivity (3 × 25 sqm, likely rent)
| Scenario | Net yield @ ₱3.0M base | Payback | Net yield @ ₱4.0M base | Payback |
|---|---|---|---|---|
| Base | 4.8% | 21 | 3.6% | 28 |
| Rent −10% | 4.2% | 24 | 3.2% | 31 |
| Cost +15% | 4.2% | 24 | 3.1% | 32 |
| Rent −10% and cost +15% | 3.7% | 27 | 2.8% | 36 |
| Vacancy 15% | 4.3% | 23 | 3.2% | 31 |
| All three combined | 3.3% | 30 | 2.5% | 40 |

Returns move about equally with rent and with cost. **Cost control matters most here**, because rent is capped by what the local market will pay.

## 7. Design choices that pay for themselves (analysis, not advice)
| Choice | Verdict |
|---|---|
| Separate electric + water meter per unit | **Yes.** Already decided. Supports ₱300–700/mo higher rent, avoids billing disputes and owner exposure to utility bills |
| Garage conversion provisions (CR stub, meter slot, lintel, floor level) | **Yes.** Small cost now, payback 3–4 yrs after conversion |
| Aircon provision (dedicated 20A circuit + sleeve in one wall per unit) | **Yes, cheap.** ~₱3–5k per unit. Helps rent and turnover, and tenants supply their own units |
| Space for motorcycle parking (alley side or garage front) | **Yes, if it fits.** Many tenants here ride motorcycles, and it supports the high end of the rent range |
| Roof deck / 4th-floor-ready structure | **Not applicable.** The owner decided on 2 levels only |
| Finishes beyond economy (tiles throughout, kitchen cabinets) | **No.** Little rent premium in this market. Use plain tile only in the CR and kitchen splash zone |

---

## Assumptions
- Rents are 2026 nominal, unfurnished, with tenants paying their own sub-metered utilities. No rent escalation is modelled (conservative). The Rent Control Act likely caps increases anyway.
- Vacancy is 8% for 3 units and 10% for 2 larger units. The maintenance reserve is 7% of gross. The owner self-manages, so management cost is ₱0.
- RPT is ₱12k/yr for the completed building (range ₱6–18k). It has not been checked with the Rodriguez Assessor.
- Income tax is 8% of gross (mixed-income earner). It would be ₱0 for a pure lessor under ₱250k gross.
- Land cost is excluded, along with depreciation, the opportunity cost of the lot, and capital gains. Project cost covers construction + permits + meters.
- ₱1.3M is assumed to build roughly the ground-floor structure + Unit A at most. This depends on the cost-estimator's numbers.
- The comp set is thin (14 usable comps, several undated or from 2025, mostly houses or San Mateo units). The low/likely/high range reflects that uncertainty.

## Open questions
1. Owner: is the owner employed or in business (mixed-income earner)? That decides whether the ₱250k exemption applies.
2. Owner: can any savings go to the project each year after ₱1.3M (₱0 / ₱100k / ₱200k)? This is the deciding factor for the phased plan.
3. Owner: which barangay is the lot in, and how far is it from a jeepney or tricycle route? Rent can swing about ±₱1,000 on this.
4. Owner or local check: walk the barangay and the local Facebook groups ("Rodriguez Rizal apartment for rent", "Montalban rentals") and record 5–10 current asking rents for 1BR units. This would firm up the comp range.
5. Would the owner accept a smaller final scope (ground floor only: Unit A + garage studio) if the 2F can't be funded?
6. Pag-IBIG: does the owner qualify for any construction loan on a rental-only building? (Probably not, but ask Pag-IBIG.)

## Hand-offs to other agents
- **cost-estimator:** confirm what ₱1.3M actually buys: (a) ground-floor structure + Unit A + garage with 2F-ready slab, or (b) less. Price a 2-unit (2 × 40 sqm) alternative, garage conversion provisions, and aircon sleeves and circuits per unit. Target ≤ ₱3.0M total for a ≥ 4.5% net yield.
- **architect:** test whether a workable 1BR (separate bedroom door) fits in 25–28 sqm. Show the Unit A + garage → 42 sqm 2BR merge option. Reserve space for motorcycle parking.
- **MEP / electrical-plumbing:** meter bank with 4 slots (3 units + future garage studio) + a house meter. CR and sewer stub-out in the garage. One 20A aircon circuit per unit.
- **compliance:** BIR lessor registration, mayor's permit for leasing, Rent Control Act limits on deposits and increases. Note that the no-setback deviation may make it hard to get an occupancy permit, which banks and the BIR may ask for.
- **project-brief owner / orchestrator:** add finding to risk #1: "rent from 1 unit cannot fund the remaining units in reasonable time; phased build needs ₱100–200k/yr owner savings or reduced scope."
