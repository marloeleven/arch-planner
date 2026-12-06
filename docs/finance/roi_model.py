"""Rent & ROI model, 3-unit apartment, Rodriguez (Montalban), Rizal.
Analysis only, not financial advice. Re-run: python roi_model.py  -> writes rent-and-roi-model.csv
All figures PHP, nominal, no rent escalation unless stated. Land cost excluded (owner already holds lot).
"""
import csv, os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "rent-and-roi-model.csv")

# ---------- Rent assumptions (PHP/month, per unit, unfurnished, tenant pays own sub-metered utilities)
RENT_25 = {"low": 4500, "likely": 5750, "high": 7000}     # ~25-28 sqm, 1 bedroom-ish / partitioned studio
RENT_40 = {"low": 7500, "likely": 8500, "high": 10000}    # ~40 sqm 2BR
RENT_GARAGE_STUDIO = {"low": 3500, "likely": 4000, "high": 4500}  # ~15-16 sqm micro studio
VACANCY = {"3x25": 0.08, "2x40": 0.10}   # share of year empty (1 month/yr ~ 8.3%)

# ---------- Operating costs (annual)
RPT = 12000             # land + building, basic 1% + SEF 1% of assessed value; range 6k-18k
COMMON_METER = 450 * 12 # stair/hall lights, meter bank, CCTV/doorbell; range 300-600/mo
INSURANCE = 0           # most small landlords skip; fire insurance ~3-6k/yr optional
MAINT_PCT = 0.07        # maintenance & repair reserve, % of gross potential rent
MGMT_PCT = 0.0          # owner self-manages (lives nearby); caretaker would be 5-10%
TAX_PCT = 0.08          # 8% optional rate on gross receipts (mixed-income earner, no 250k exemption)

def noi(gross_potential, vacancy, tax=True):
    eff = gross_potential * (1 - vacancy)
    opex = RPT + COMMON_METER + INSURANCE + gross_potential * (MAINT_PCT + MGMT_PCT)
    t = eff * TAX_PCT if tax else 0
    return eff, opex, t, eff - opex - t

rows = []
def sec(title): rows.append([]); rows.append([f"== {title} =="])
def row(*a): rows.append(list(a))

# ---------- 1. Comps
sec("1. RENT COMPS (searched 2026-12-01; aggregator pages, many undated; verify on ground)")
row("Source", "Location", "Type", "Area sqm", "Rent PHP/mo", "Date/notes")
comps = [
 ("Search snippet (listing aggregator)", "Villa San Isidro, San Jose, Rodriguez", "New apartment 1BR/1CR, max 5 pax", "n/a", 6000, "undated; best direct comp"),
 ("waa2.ph", "San Isidro, Rodriguez", "House 2 rooms", "n/a", 7000, "undated"),
 ("waa2.ph", "Rizal (near Rodriguez)", "House 2BR", 50, 10600, "undated"),
 ("Lamudi / Dot Property", "Manggahan (Lamar Subd.), Rodriguez", "House 2BR", 49.5, 9500, "active Dec 2026 page"),
 ("Lamudi / Dot Property", "Manggahan, Rodriguez", "House 2BR corner", 52, 11000, "active Dec 2026 page"),
 ("Lamudi / Dot Property", "San Jose, Rodriguez", "House 2BR", 52, 11000, "active Dec 2026 page"),
 ("OnePropertee (Jun 2025)", "Rodriguez/Montalban", "House 1BR", "n/a", 8000, "Jun 2025"),
 ("OnePropertee (Jun 2025)", "Rodriguez/Montalban", "Rowhouse 2BR", "n/a", 10000, "Jun 2025"),
 ("rentscout.ph", "Guitnang Bayan 1, San Mateo", "1BR unit + motor parking", "n/a", 7500, "2026"),
 ("rentscout.ph", "San Mateo", "1BR condo", "n/a", 7500, "2026"),
 ("rentscout.ph", "Eastern View Park, San Mateo", "Apartment", "n/a", 8000, "last seen Aug 1"),
 ("rentscout.ph", "Banaba, San Mateo", "Room+kitchen+bath", "n/a", 5000, "2026"),
 ("rentscout.ph", "San Mateo", "Studio apartment", "n/a", 3000, "2026"),
 ("OnePropertee", "San Jose del Monte, Bulacan (similar fringe)", "Studio w/ internet", 28, 4500, "Nov 2026"),
]
for c in comps: row(*c)
row("Excluded", "waa2 Rodriguez 1BR 50sqm 35,000 / 2BR 45sqm 29,000; Dot Property 1BR furnished 45,000; FazWaz Rizal 1BR avg 35,700", "outliers / likely mislabeled", "", "", "")

sec("Rent assumption per unit (PHP/mo)")
row("Unit", "Low", "Likely", "High")
row("~25-28 sqm (3-unit mix)", *RENT_25.values())
row("~40 sqm 2BR (2-unit mix)", *RENT_40.values())
row("Garage -> micro studio ~15-16 sqm", *RENT_GARAGE_STUDIO.values())

# ---------- 2. Unit mix
sec("2. UNIT MIX (likely rents)")
row("Mix", "Units", "Gross potential/yr", "Vacancy", "Effective/yr", "Opex/yr", "Tax/yr", "NOI/yr", "Notes")
for name, n, r, v, note in [
    ("3 x 25 sqm", 3, RENT_25["likely"], VACANCY["3x25"], "deeper tenant pool at <=6k; vacancy spread over 3 units"),
    ("2 x 40 sqm", 2, RENT_40["likely"], VACANCY["2x40"], "fewer walls/kitchens/CRs/meters: build cost ~5-8% lower; 1 vacancy = 50% income loss"),
]:
    gp = n * r * 12
    eff, opex, t, n_ = noi(gp, v)
    row(name, n, gp, v, round(eff), round(opex), round(t), round(n_), note)
gp = 3 * RENT_25["likely"] * 12 + RENT_GARAGE_STUDIO["likely"] * 12
eff, opex, t, n_ = noi(gp, 0.09)
row("3 x 25 + garage studio (later)", 4, gp, 0.09, round(eff), round(opex), round(t), round(n_), "garage conversion cost ~80-150k")

# ---------- 3. Garage value
sec("3. GARAGE CONVERSION OPTIONS (likely)")
row("Option", "Added rent PHP/mo", "Added NOI/yr", "Conversion cost low", "Conversion cost high", "Payback yrs (low-high cost)")
for opt, add in [("Micro studio (own CR + sink, own meters)", RENT_GARAGE_STUDIO["likely"]),
                 ("Extra bedroom for Unit A (Unit A becomes ~42 sqm 2BR)", 2000),
                 ("Rent as parking slot to a neighbour (before conversion)", 1000)]:
    addn = add * 12 * (1 - 0.09) * (1 - TAX_PCT) - add * 12 * MAINT_PCT
    lo, hi = {"Micro studio (own CR + sink, own meters)": (100000, 150000),
              "Extra bedroom for Unit A (Unit A becomes ~42 sqm 2BR)": (50000, 90000),
              "Rent as parking slot to a neighbour (before conversion)": (0, 0)}[opt]
    pb = f"{lo/addn:.1f}-{hi/addn:.1f}" if lo else "immediate"
    row(opt, add, round(addn), lo, hi, pb)

# ---------- 4. Opex detail
sec("4. OPERATING COSTS - 3 x 25 sqm at likely rent")
gp = 3 * RENT_25["likely"] * 12
eff, opex, t, n_ = noi(gp, VACANCY["3x25"])
row("Item", "PHP/yr", "Basis")
row("Gross potential rent", gp, "3 x 5,750 x 12")
row("Vacancy allowance", round(-gp * VACANCY["3x25"]), "8% (~1 month/yr per unit)")
row("Real property tax", -RPT, "range 6k-18k; basic 1% + SEF 1% of assessed value; confirm with Rodriguez Assessor")
row("Common meter (house)", -COMMON_METER, "stair/hall lights; 300-600/mo")
row("Maintenance reserve", round(-gp * MAINT_PCT), "7% of gross (paint, plumbing, roof, turnover cleaning)")
row("Insurance", -INSURANCE, "optional fire policy 3-6k/yr")
row("Management", 0, "self-managed; caretaker 5-10% if hired")
row("Income tax", round(-t), "8% of gross receipts (option); graduated + 40% OSD may be lower")
row("Net operating income after tax", round(n_), "")

# ---------- 5. Returns
sec("5. RETURNS at total project cost (3 x 25 sqm; land excluded)")
row("Project cost", "Rent case", "Gross rent/yr", "NOI after tax/yr", "Gross yield", "Net yield", "Simple payback yrs")
for cost in (1_300_000, 3_000_000, 4_000_000):
    for case in ("low", "likely", "high"):
        gp = 3 * RENT_25[case] * 12
        _, _, _, n_ = noi(gp, VACANCY["3x25"])
        row(cost, case, gp, round(n_), f"{gp/cost:.1%}", f"{n_/cost:.1%}", round(cost / n_, 1))
row("Note", "1.3M row is theoretical: 1.3M is not expected to build 3 finished units (see brief risk #1)")
row("Benchmark", "Pag-IBIG MP2 savings has paid ~6-7%/yr tax-free dividends in recent years; time deposits ~4-6% gross")

# ---------- 5b. Phased
sec("5b. PHASED BUILD: 1.3M = structure for ground floor + Unit A finished (2F slab as temp roof)")
row("Remaining cost to finish 2F (Units B+C)", "Owner extra savings/yr", "Rent case", "Years to fund 2F (Unit A rent only)", "Years to fund garage studio afterwards")
for rem in (1_200_000, 1_700_000, 2_500_000):
    for extra in (0, 100_000, 200_000):
        for case in ("likely",):
            gp1 = RENT_25[case] * 12
            # single unit: lower fixed costs share; RPT on partial building lower
            eff = gp1 * (1 - 0.08)
            n1 = eff - 6000 - 300 * 12 - gp1 * MAINT_PCT - eff * TAX_PCT
            yrs = rem / (n1 + extra)
            # after 2F, 3 units fund garage studio 125k
            _, _, _, n3 = noi(3 * RENT_25[case] * 12, 0.08)
            yrs_g = 125000 / (n3 + extra)
            row(rem, extra, case, round(yrs, 1), round(yrs_g, 1))
row("Unit A only NOI/yr (likely)", round(RENT_25['likely']*12*0.92 - 6000 - 3600 - RENT_25['likely']*12*MAINT_PCT - RENT_25['likely']*12*0.92*TAX_PCT))

# ---------- 6. Sensitivity
sec("6. SENSITIVITY (3 x 25 sqm, base cost 3.0M and 4.0M, likely rent)")
row("Scenario", "Cost", "NOI/yr", "Net yield", "Payback yrs")
for base in (3_000_000, 4_000_000):
    for name, cm, rm, vac in [("Base", 1, 1, 0.08), ("Rent -10%", 1, 0.9, 0.08), ("Cost +15%", 1.15, 1, 0.08),
                              ("Rent -10% and cost +15%", 1.15, 0.9, 0.08), ("Vacancy 15%", 1, 1, 0.15),
                              ("Rent -10%, cost +15%, vacancy 15%", 1.15, 0.9, 0.15)]:
        cost = base * cm
        _, _, _, n_ = noi(3 * RENT_25["likely"] * rm * 12, vac)
        row(f"{name} (base {base/1e6:.1f}M)", round(cost), round(n_), f"{n_/cost:.1%}", round(cost / n_, 1))

# ---------- 7. Loan
sec("7. LOAN TO FILL GAP (illustrative; eligibility for rental use not confirmed)")
row("Borrow", "Rate", "Term yrs", "Monthly amortisation", "3-unit NOI/mo (likely)", "Monthly cash flow")
_, _, _, n3 = noi(3 * RENT_25["likely"] * 12, 0.08)
for P, r, yrs in [(1_700_000, 0.0625, 15), (1_700_000, 0.0625, 25), (1_700_000, 0.09, 15), (2_700_000, 0.0625, 25), (2_700_000, 0.09, 15)]:
    i = r / 12; n = yrs * 12
    pmt = P * i / (1 - (1 + i) ** -n)
    row(P, f"{r:.2%}", yrs, round(pmt), round(n3 / 12), round(n3 / 12 - pmt))

with open(OUT, "w", newline="", encoding="utf-8-sig") as f:
    csv.writer(f).writerows(rows)

sec("ASSUMPTIONS / OPEN QUESTIONS / HAND-OFFS: see rent-and-roi.md")
with open(OUT, "w", newline="", encoding="utf-8-sig") as f:
    csv.writer(f).writerows(rows)
for r in rows: print(" | ".join(str(x) for x in r))
