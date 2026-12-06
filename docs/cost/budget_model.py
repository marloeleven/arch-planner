"""
Parametric budget check - 3-unit, 2-storey RC apartment, Rodriguez (Montalban), Rizal.
No floor plans yet: quantities are derived from the lot geometry in docs/project-brief.md
(60 sqm trapezoid, full coverage, 2 levels = ~120 sqm gross).

Run:  python budget_model.py   -> writes budget-check.xlsx and budget-check-boq.csv next to this file.
All money in PHP. Prices: late-2026 Metro Manila / Rizal retail (see budget-check.md for sources).
"""
import csv, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter

HERE = os.path.dirname(os.path.abspath(__file__))
GFA = 120.0          # gross floor area, sqm (2 x 60)
BUDGET = 1_300_000
L, M, H = 0, 1, 2    # low / likely / high index

# ---------------------------------------------------------------- unit prices (L, M, H)
P = {
    "cement":   (250, 275, 300),     # PHP / 40 kg bag
    "sand":     (800, 1000, 1300),   # PHP / m3 (Montalban is a quarry area -> low-end aggregates)
    "gravel":   (1000, 1200, 1500),  # PHP / m3, 3/4"
    "rebar_kg": (42, 47, 55),        # PHP / kg, incl. tie wire & 5% waste (10/12/16 mm mix)
    "chb4":     (12, 15, 18),        # PHP / pc
    "chb6":     (15, 19, 22),        # PHP / pc
}
def conc_mat(i):  # site-mixed Class A (1:2:4) ~ f'c 21 MPa, 9.5 bags incl. waste
    return 9.5 * P["cement"][i] + 0.5 * P["sand"][i] + 1.0 * P["gravel"][i]
def chb6_mat(i):  # per sqm wall: 13.1 CHB + 0.75 bag cement (mortar+grout) + sand + 3.0 kg rebar
    return 13.1 * P["chb6"][i] + 0.75 * P["cement"][i] + 0.06 * P["sand"][i] + 3.0 * P["rebar_kg"][i]
def chb4_mat(i):
    return 13.1 * P["chb4"][i] + 0.50 * P["cement"][i] + 0.04 * P["sand"][i] + 2.2 * P["rebar_kg"][i]
def plaster_mat(i):  # 16 mm, both coats
    return 0.22 * P["cement"][i] + 0.02 * P["sand"][i]
def trio(f):
    return tuple(round(f(i)) for i in (L, M, H))

# ---------------------------------------------------------------- quantities (derived)
# RC frame: ~12 columns 300x300 (near-fault: engineer may go 300x400), footings 1.2x1.2x0.35
Q = {}
Q["col"]   = 12 * 0.30 * 0.30 * 7.5           # footing top to roof beam
Q["ftg"]   = 12 * 1.2 * 1.2 * 0.35
Q["tieb"]  = 47 * 0.25 * 0.40                 # tie/grade beams, perimeter 32 m + interior 15 m
Q["wftg"]  = 47 * 0.60 * 0.20 * 0.55          # strip footing under CHB walls (partly under tie beam)
Q["sog"]   = 60 * 0.105                        # slab on grade 100 mm (125 at garage)
Q["slab2"] = 57 * 0.125                        # 2F suspended slab (less stair opening)
Q["bm2"]   = 50 * 0.25 * 0.325                 # 2F beams below slab
Q["bmR"]   = 50 * 0.20 * 0.35                  # roof beams
Q["stair"] = 1.5
Q["lint"]  = 1.5                               # lintels, stiffener columns, sills
CONC = {k: round(v, 2) for k, v in Q.items()}
CONC_TOT = sum(CONC.values())
RB = dict(col=180, ftg=70, tieb=110, wftg=40, sog=25, slab2=85, bm2=140, bmR=120, stair=100, lint=80)  # kg/m3, near-fault
REBAR_KG = round(sum(CONC[k] * RB[k] for k in CONC))
FORM_SQM = 310                                  # contact area; plywood/lumber ~3 reuses
EXC_M3 = 52
WALL6 = 164; WALL4 = 118; PLASTER = 540; PAINT = 600
ROOF = 70; CEIL = 55; TILE_FLR = 95; TILE_WALL = 48

# ---------------------------------------------------------------- BOQ lines
# (trade, item, qty, unit, mat/unit (L,M,H), labor/unit (L,M,H), phase, ground-floor-first fraction)
# Phases: P0 pre-construction | P1 structure+roof | P2 walls, openings, MEP rough-in
#         P3A finish Unit A + common | P3B finish Unit B | P3C finish Unit C
B = []
def add(trade, item, qty, unit, mat, lab, phase, gf):
    B.append(dict(trade=trade, item=item, qty=qty, unit=unit, mat=mat, lab=lab, phase=phase, gf=gf))

cm = trio(conc_mat); cl = (1500, 2000, 2500)
add("01 General requirements", "Temporary facilities (bodega, temp toilet, temp power/water, signage)", 1, "lot", (15000, 25000, 35000), (0, 0, 0), "P1", 0.8)
add("01 General requirements", "Tools & equipment rental (mixer, vibrator, scaffolds, bar cutter)", 1, "lot", (25000, 35000, 50000), (0, 0, 0), "P1", 0.6)
add("01 General requirements", "Water/power used during construction", 1, "lot", (6000, 10000, 14000), (0, 0, 0), "P1", 0.6)
add("01 General requirements", "Hauling of spoil & debris, final cleanup", 1, "lot", (8000, 12000, 18000), (0, 0, 0), "P3A", 0.7)
add("02 Earthworks", "Excavation for footings & tie beams (manual)", EXC_M3, "m3", (0, 0, 0), (350, 450, 600), "P1", 1)
add("02 Earthworks", "Backfill & compaction", 30, "m3", (0, 0, 0), (200, 250, 350), "P1", 1)
add("02 Earthworks", "Gravel bedding under slab on grade", 8, "m3", P["gravel"], (150, 200, 250), "P1", 1)
add("02 Earthworks", "Soil poisoning (termite)", 1, "lot", (4000, 6000, 8000), (0, 0, 0), "P1", 1)
for k, name, gf in [("ftg", "Isolated footings", 1), ("wftg", "Wall strip footings", 1), ("tieb", "Tie / grade beams", 1),
                    ("sog", "Slab on grade", 1), ("col", "Columns", 0.6), ("bm2", "2F beams", 1),
                    ("slab2", "2F suspended slab (125 mm)", 1), ("bmR", "Roof beams", 0),
                    ("stair", "Stair (RC)", 0), ("lint", "Lintels, stiffeners, sills", 0.5)]:
    add("03 Concrete (site-mixed Class A, f'c 21 MPa)", name, CONC[k], "m3", cm, cl, "P1", gf)
# rebar & formwork split pro-rata to GF-first concrete share
gf_conc = sum(b["qty"] * b["gf"] for b in B if b["trade"].startswith("03")) / CONC_TOT
gf_rebar = sum(CONC[k]*RB[k]*f for k, f in dict(col=0.6, ftg=1, tieb=1, wftg=1, sog=1, slab2=1, bm2=1, bmR=0, stair=0, lint=0.5).items()) / REBAR_KG
add("04 Reinforcing steel", f"Rebar Gr 40/60, 10-16 mm, ~{REBAR_KG/CONC_TOT:.0f} kg/m3 avg x {CONC_TOT:.1f} m3", REBAR_KG, "kg", P["rebar_kg"], (8, 10, 13), "P1", round(gf_rebar * 1.03, 3))
add("05 Formwork", "Plywood, coco lumber, nails, shoring (3 reuses)", FORM_SQM, "sqm", (180, 250, 330), (150, 200, 250), "P1", round(gf_conc, 3))
add("06 Masonry", '6" CHB exterior/firewalls incl. mortar, grout, 10 mm bars', WALL6, "sqm", trio(chb6_mat), (250, 320, 400), "P2", 0.5)
add("06 Masonry", '4" CHB interior partitions', WALL4, "sqm", trio(chb4_mat), (220, 280, 350), "P2", 0.45)
add("06 Masonry", "Plaster 16 mm (walls + slab soffit)", PLASTER, "sqm", trio(plaster_mat), (100, 140, 200), "P2", 0.5)
add("07 Roofing", "Pre-painted long-span 0.4 mm on C-purlins + steel framing, flashing, gutter, foil insulation", ROOF, "sqm", (850, 1045, 1300), (250, 300, 400), "P1", 0)
add("07 Roofing", "Temporary waterproofing of 2F slab (GF-first plan only)", 60, "sqm", (0, 0, 0), (0, 0, 0), "P1", 0)
add("08 Ceiling", "2F ceiling: fiber-cement board on metal furring (GF ceiling = painted slab)", CEIL, "sqm", (380, 450, 550), (150, 200, 250), "P3B", 0)
add("09 Doors & windows", "Unit main doors (steel/solid panel, jamb, lockset)", 3, "set", (5500, 7000, 9000), (800, 1000, 1500), "P2", 1/3)
add("09 Doors & windows", "Stair / common entry door", 1, "set", (5500, 7000, 9000), (800, 1000, 1500), "P2", 1)
add("09 Doors & windows", "Toilet doors (PVC)", 3, "set", (2500, 3200, 4000), (400, 500, 700), "P3A", 1/3)
add("09 Doors & windows", "Bedroom doors (flush, hollow core)", 3, "set", (3000, 3800, 4500), (400, 500, 700), "P3A", 1/3)
add("09 Doors & windows", "Aluminum sliding/awning windows with glass (installed)", 12, "sqm", (3800, 4500, 5500), (0, 0, 0), "P2", 0.4)
add("09 Doors & windows", "Window security grills", 12, "sqm", (900, 1200, 1600), (0, 0, 0), "P2", 0.4)
add("09 Doors & windows", "Garage gate, fabricated steel swing/sliding 3.0 x 2.4 m", 7.2, "sqm", (2500, 3500, 5000), (0, 0, 0), "P2", 1)
add("09 Doors & windows", "Stair railing, steel", 8, "lm", (1200, 1600, 2200), (0, 0, 0), "P2", 0)
add("10 Finishes", "Floor screed / topping, plain cement finish (all floors, stair, garage)", GFA, "sqm", (100, 125, 150), (80, 100, 140), "P2", 0.5)
add("10 Finishes", "Floor tiles 60x60 ceramic, units + toilets (adhesive, grout)", TILE_FLR, "sqm", (450, 600, 750), (350, 450, 600), "P3A", 1/3)
add("10 Finishes", "Wall tiles: toilet wet walls + kitchen backsplash", TILE_WALL, "sqm", (450, 600, 750), (350, 450, 600), "P3A", 1/3)
add("10 Finishes", "Kitchenette counter (RC slab on CHB, tiled top)", 3, "unit", (5000, 7000, 9000), (2000, 2500, 3000), "P3A", 1/3)
add("11 Painting", "Interior/exterior latex: putty, primer + 2 coats", PAINT, "sqm", (55, 75, 100), (80, 110, 160), "P3A", 0.5)
add("11 Painting", "Enamel on steel gates, grills, railing", 1, "lot", (5000, 7000, 10000), (0, 0, 0), "P3A", 0.6)
add("12 Plumbing & sanitary", "Septic tank, 3-chamber RC/CHB ~4 m3 (under garage)", 1, "lot", (30000, 40000, 55000), (15000, 20000, 28000), "P1", 1)
add("12 Plumbing & sanitary", "Underground sanitary & storm lines, cleanouts", 1, "lot", (15000, 20000, 27000), (0, 0, 0), "P1", 1)
add("12 Plumbing & sanitary", "Water lines (PPR) from 4-meter bank to units, valves", 1, "lot", (25000, 32000, 42000), (0, 0, 0), "P2", 0.5)
add("12 Plumbing & sanitary", "Above-ground sanitary, vent, floor drains, downspouts", 1, "lot", (20000, 25000, 33000), (0, 0, 0), "P2", 0.4)
add("12 Plumbing & sanitary", "Fixtures per unit: WC, lavatory, shower set, kitchen sink, accessories", 3, "unit", (9900, 14000, 20500), (0, 0, 0), "P3A", 1/3)
add("12 Plumbing & sanitary", "Plumbing labor (rough-in + fixture setting) per unit", 3, "unit", (0, 0, 0), (12000, 15000, 20000), "P2", 1/3)
add("12 Plumbing & sanitary", "Garage-conversion stub-outs (capped WC/lav/sink lines)", 1, "lot", (3000, 5000, 7000), (0, 0, 0), "P1", 1)
add("13 Electrical", "Embedded conduits, boxes & sleeves in slabs/columns", 1, "lot", (6000, 8000, 10000), (0, 0, 0), "P1", 0.6)
add("13 Electrical", "Service entrance + 4-gang meter bank, grounding", 1, "lot", (20000, 28000, 40000), (0, 0, 0), "P2", 0.8)
add("13 Electrical", "Per unit: panel, breakers, THHN wire, devices, LED fixtures", 3, "unit", (18000, 24000, 32000), (12000, 15000, 20000), "P2", 1/3)
add("13 Electrical", "Common area: stair/garage lights, house panel, garage provision", 1, "lot", (8000, 12000, 16000), (4000, 5000, 7000), "P2", 0.6)
add("14 Fire & life safety", "Smoke detectors (4), extinguishers (4), emergency lights (2)", 1, "lot", (10000, 12600, 16800), (0, 0, 0), "P3A", 0.5)
add("15 Site works", "Driveway apron, sidewalk patch, drainage tie-in", 1, "lot", (8000, 12000, 18000), (0, 0, 0), "P3A", 1)

# Unit-specific finish items split equally into P3A / P3B / P3C (Unit A carries common items)
PER_UNIT_ITEMS = ("Toilet doors", "Bedroom doors", "Floor tiles", "Wall tiles", "Kitchenette", "Fixtures per unit")

SOFT = [  # item, (L, M, H), phase, gf-first fraction
    ("Relocation survey (geodetic engineer)", (12000, 18000, 25000), "P0", 1),
    ("Soil investigation (1-2 boreholes w/ SPT or test pits + DCP)", (25000, 40000, 70000), "P0", 1),
    ("Design & signed/sealed plans: Arch, Struct (w/ calcs), Elec, Sanitary/Plumbing", (50000, 80000, 130000), "P0", 1),
    ("Building permit + ancillary, locational/zoning, barangay, BFP FSEC", (25000, 40000, 60000), "P0", 1),
    ("Engineer's periodic site inspection / logbook signing", (20000, 40000, 60000), "P1", 0.8),
    ("Occupancy permit + FSIC", (5000, 8000, 12000), "P3A", 1),
    ("Meralco connection x4 meters (deposits, inspection/CEI, service drop)", (20000, 30000, 40000), "P3A", 0.5),
    ("Manila Water connection x4 meters (fees, deposit, tapping)", (20000, 28000, 40000), "P3A", 0.5),
    ("Notarization, documents, transport, misc.", (5000, 8000, 12000), "P0", 1),
]

# Markups by scenario (L, M, H)
SCEN = {
    "GC":  dict(name="General contractor (supply + labor)", ohp=(0.12, 0.15, 0.20), vat=(0.0, 0.0, 0.12), owner=(0, 0, 0)),
    "PAK": dict(name="Pakyaw (labor-only) + owner-bought materials", ohp=(0.0, 0.0, 0.0), vat=(0, 0, 0),
                owner=(0.05, 0.07, 0.10)),  # owner-side: extra waste/pilferage, foreman stipend, deliveries
}
PAK_LABOR_MARGIN = (0.0, 0.0, 0.0)  # pakyaw unit rates already include the crew boss margin
CONTINGENCY = 0.10

# ---------------------------------------------------------------- compute
def line_cost(b, i):
    m = b["qty"] * b["mat"][i]; l = b["qty"] * b["lab"][i]
    return m, l

def phase_split(b):
    """returns dict phase->fraction"""
    if any(b["item"].startswith(x) for x in PER_UNIT_ITEMS):
        return {"P3A": 1/3, "P3B": 1/3, "P3C": 1/3}
    if b["phase"] == "P3B" and b["trade"].startswith("08"):
        return {"P3B": 0.5, "P3C": 0.5}
    if b["item"].startswith("Interior/exterior latex"):
        return {"P3A": 0.4, "P3B": 0.3, "P3C": 0.3}
    return {b["phase"]: 1.0}

def construction_factor(scen, i):
    s = SCEN[scen]
    return (1 + s["ohp"][i]) * (1 + s["vat"][i]) * (1 + s["owner"][i]) * (1 + CONTINGENCY)

def line_total(b, scen, i):
    m, l = line_cost(b, i)
    if b["item"].startswith("Temporary waterproofing"):
        return 0.0
    if scen == "PAK":
        l *= 1 + PAK_LABOR_MARGIN[i]
    return (m + l) * construction_factor(scen, i)

def soft_total(i):
    return sum(s[1][i] for s in SOFT)

PHASES = ["P0", "P1", "P2", "P3A", "P3B", "P3C"]
PH_NAME = {
    "P0": "Phase 0 - Survey, soil test, design, permits",
    "P1": "Phase 1 - Foundations, full RC frame, 2F slab, stair, roof",
    "P2": "Phase 2 - CHB walls, plaster, doors/windows, MEP rough-in, screed",
    "P3A": "Phase 3A - Finish Unit A (GF) + common areas + occupancy",
    "P3B": "Phase 3B - Finish Unit B (2F) incl. ceiling",
    "P3C": "Phase 3C - Finish Unit C (2F) incl. ceiling",
}

def phase_costs(scen, i):
    out = {p: 0.0 for p in PHASES}
    for b in B:
        t = line_total(b, scen, i)
        for p, f in phase_split(b).items():
            out[p] += t * f
    for name, v, p, _ in SOFT:
        out[p] += v[i]  # contingency on post-design soft items
    return out

def gf_first_cost(scen, i, rent_garage=False):
    """Ground-floor-first plan: full foundations + GF columns + 2F slab as temporary roof,
    GF walls/MEP, finish Unit A, rough meters for future. 2F built later."""
    tot = 0.0
    for b in B:
        if b["item"].startswith("Temporary waterproofing"):
            m = 60 * (200, 250, 320)[i]  # cementitious waterproofing + slope topping
            tot += m * construction_factor(scen, i); continue
        tot += line_total(b, scen, i) * b["gf"]
    for name, v, p, gf in SOFT:
        tot += v[i] * gf
    if rent_garage:  # convert garage now into micro studio instead of car parking
        tot += (90000, 120000, 160000)[i]
    return tot

# ---------------------------------------------------------------- outputs
def money(x): return round(x, -2)

rows_boq = []
for b in B:
    if b["item"].startswith("Temporary waterproofing"):
        continue
    r = dict(Trade=b["trade"], Item=b["item"], Qty=round(b["qty"], 2), Unit=b["unit"],
             MatUnit_Low=b["mat"][L], MatUnit_Likely=b["mat"][M], MatUnit_High=b["mat"][H],
             LabUnit_Low=b["lab"][L], LabUnit_Likely=b["lab"][M], LabUnit_High=b["lab"][H])
    for i, tag in ((L, "Low"), (M, "Likely"), (H, "High")):
        m, l = line_cost(b, i)
        r[f"Material_{tag}"] = round(m); r[f"Labor_{tag}"] = round(l); r[f"Direct_{tag}"] = round(m + l)
    r["Phase"] = b["phase"]; r["Contractor_quote"] = ""
    rows_boq.append(r)

with open(os.path.join(HERE, "budget-check-boq.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(rows_boq[0].keys())); w.writeheader(); w.writerows(rows_boq)

# trade summary
trades = {}
for r in rows_boq:
    t = trades.setdefault(r["Trade"], [0, 0, 0, 0, 0, 0])
    for k, tag in enumerate(("Low", "Likely", "High")):
        t[k] += r[f"Material_{tag}"]; t[k + 3] += r[f"Labor_{tag}"]

def summary(scen):
    res = {}
    for i, tag in ((L, "Low"), (M, "Likely"), (H, "High")):
        mat = sum(r[f"Material_{tag}"] for r in rows_boq)
        lab = sum(r[f"Labor_{tag}"] for r in rows_boq)
        if scen == "PAK": lab_eff = lab * (1 + PAK_LABOR_MARGIN[i])
        else: lab_eff = lab
        direct = mat + lab_eff
        s = SCEN[scen]
        ohp = direct * s["ohp"][i]
        owner = (direct + ohp) * s["owner"][i]
        vat = (direct + ohp) * s["vat"][i]
        sub = direct + ohp + owner + vat
        cont = sub * CONTINGENCY
        constr = sub + cont
        soft = soft_total(i)
        grand = constr + soft
        res[tag] = dict(materials=mat, labor=lab_eff, labor_pct=lab_eff / mat, direct=direct, ohp=ohp, owner=owner,
                        vat=vat, contingency=cont, construction=constr, soft=soft, grand=grand,
                        per_sqm=grand / GFA, constr_per_sqm=constr / GFA, per_unit=grand / 3)
    return res

SUM = {s: summary(s) for s in SCEN}
PHC = {s: {tag: phase_costs(s, i) for i, tag in ((L, "Low"), (M, "Likely"), (H, "High"))} for s in SCEN}
GF1 = {s: {tag: gf_first_cost(s, i) for i, tag in ((L, "Low"), (M, "Likely"), (H, "High"))} for s in SCEN}
GF1G = {s: {tag: gf_first_cost(s, i, True) for i, tag in ((L, "Low"), (M, "Likely"), (H, "High"))} for s in SCEN}

# --- print console summary
print(f"Concrete {CONC_TOT:.1f} m3 ({CONC_TOT/GFA:.2f} m3/sqm), rebar {REBAR_KG} kg, GF-first concrete share {gf_conc:.2f}")
for s in SCEN:
    print("\n==", SCEN[s]["name"])
    for tag in ("Low", "Likely", "High"):
        d = SUM[s][tag]
        print(f"  {tag:6} mat {d['materials']:>10,.0f} lab {d['labor']:>9,.0f} ({d['labor_pct']:.0%}) OHP {d['ohp']:>8,.0f} "
              f"owner {d['owner']:>7,.0f} VAT {d['vat']:>8,.0f} cont {d['contingency']:>8,.0f} constr {d['construction']:>10,.0f} "
              f"soft {d['soft']:>8,.0f} GRAND {d['grand']:>10,.0f}  /sqm {d['per_sqm']:>7,.0f}")
    for tag in ("Low", "Likely", "High"):
        cum = 0; line = []
        for p in PHASES:
            cum += PHC[s][tag][p]; line.append(f"{p}:{PHC[s][tag][p]:,.0f}(cum {cum:,.0f})")
        print("  ", tag, " | ".join(line))
    print("   GF-first:", {k: f"{v:,.0f}" for k, v in GF1[s].items()}, " +garage studio:", {k: f"{v:,.0f}" for k, v in GF1G[s].items()})
print("\nTrades (likely mat+lab direct):")
for t, v in trades.items():
    print(f"  {t:50} {v[1]+v[4]:>10,.0f}")

# ---------------------------------------------------------------- XLSX
wb = Workbook()
hdr = Font(bold=True, color="FFFFFF"); fill = PatternFill("solid", fgColor="1F4E78")
def sheet(ws, rows, widths=None):
    for r in rows: ws.append(r)
    for c in ws[1]: c.font = hdr; c.fill = fill; c.alignment = Alignment(wrap_text=True)
    for idx in range(1, ws.max_column + 1):
        ws.column_dimensions[get_column_letter(idx)].width = (widths or {}).get(idx, 14)
    ws.freeze_panes = "A2"
    for row in ws.iter_rows(min_row=2):
        for c in row:
            if isinstance(c.value, (int, float)) and abs(c.value) >= 1000: c.number_format = "#,##0"

ws = wb.active; ws.title = "Summary"
rows = [["Item", "GC Low", "GC Likely", "GC High", "Pakyaw Low", "Pakyaw Likely", "Pakyaw High"]]
for k, lab in [("materials", "Materials"), ("labor", "Labor (incl. pakyaw margin)"), ("ohp", "Contractor OH&P"),
               ("owner", "Owner-side waste/foreman (pakyaw)"), ("vat", "VAT 12% (high case only)"),
               ("contingency", "Contingency 10%"), ("construction", "CONSTRUCTION TOTAL"), ("soft", "Soft costs"),
               ("grand", "GRAND TOTAL"), ("per_sqm", "Grand total per sqm (120 sqm)"), ("per_unit", "Grand total per unit (3)")]:
    rows.append([lab] + [round(SUM[s][t][k]) for s in ("GC", "PAK") for t in ("Low", "Likely", "High")])
rows.append(["Labor as % of materials"] + [f"{SUM[s][t]['labor_pct']:.0%}" for s in ("GC", "PAK") for t in ("Low", "Likely", "High")])
rows.append(["Budget", BUDGET]); rows.append(["Gap vs budget (likely, GC / Pakyaw)", round(SUM['GC']['Likely']['grand'] - BUDGET), round(SUM['PAK']['Likely']['grand'] - BUDGET)])
sheet(ws, rows, {1: 42})

ws = wb.create_sheet("BOQ (quote compare)")
keys = list(rows_boq[0].keys())
sheet(ws, [keys] + [[r[k] for k in keys] for r in rows_boq], {1: 30, 2: 60})

ws = wb.create_sheet("By trade")
rows = [["Trade", "Mat Low", "Mat Likely", "Mat High", "Lab Low", "Lab Likely", "Lab High", "Direct Likely", "Share of direct"]]
dl = sum(v[1] + v[4] for v in trades.values())
for t, v in trades.items():
    rows.append([t] + [round(x) for x in v] + [round(v[1] + v[4]), f"{(v[1]+v[4])/dl:.1%}"])
sheet(ws, rows, {1: 46})

ws = wb.create_sheet("Phases")
rows = [["Phase", "Scenario", "Low", "Likely", "High", "Cum Low", "Cum Likely", "Cum High", "Within 1.3M (likely)?"]]
for s in SCEN:
    cum = [0, 0, 0]
    for p in PHASES:
        vals = [PHC[s][t][p] for t in ("Low", "Likely", "High")]
        cum = [c + v for c, v in zip(cum, vals)]
        rows.append([PH_NAME[p], SCEN[s]["name"]] + [round(v) for v in vals] + [round(c) for c in cum] + ["YES" if cum[1] <= BUDGET else "no"])
for s in SCEN:
    rows.append(["ALT: Ground-floor-first (Unit A finished, 2F later)", SCEN[s]["name"]] + [round(GF1[s][t]) for t in ("Low", "Likely", "High")] + ["", "", "", "YES" if GF1[s]["Likely"] <= BUDGET else "no"])
    rows.append(["ALT: GF-first + garage converted to micro-studio now", SCEN[s]["name"]] + [round(GF1G[s][t]) for t in ("Low", "Likely", "High")] + ["", "", "", "YES" if GF1G[s]["Likely"] <= BUDGET else "no"])
sheet(ws, rows, {1: 60, 2: 40})

ws = wb.create_sheet("Soft costs")
sheet(ws, [["Item", "Low", "Likely", "High", "Phase"]] + [[n, *v, p] for n, v, p, _ in SOFT] +
      [["TOTAL", soft_total(L), soft_total(M), soft_total(H), ""]], {1: 70})

ws = wb.create_sheet("Unit prices")
rows = [["Material / labor", "Unit", "Low", "Likely", "High", "Source (accessed 2026-12-01)"]]
src_mm = "metro-manila-leads price guide, 25 Feb 2026; aedoconstruction.com 2026 blogs"
rows += [
    ["Portland cement 40 kg", "bag", 250, 275, 300, "Feb-2026 MM list P240-280 + Concreat ~P30/bag 2026 hikes (BusinessWorld 30 Mar 2026)"],
    ["Rebar 10 mm x 6 m", "pc", 160, 180, 200, src_mm],
    ["Rebar 12 mm x 6 m", "pc", 218, 245, 280, src_mm],
    ["Rebar 16 mm x 6 m", "pc", 355, 420, 480, src_mm],
    ["Rebar average incl. tie wire & waste", "kg", *P["rebar_kg"], "derived from per-piece prices / PNS 49 mass"],
    ['CHB 4"', "pc", *P["chb4"], src_mm], ['CHB 6"', "pc", *P["chb6"], src_mm],
    ["Washed sand", "m3", *P["sand"], src_mm + "; Montalban quarry proximity -> low-mid"],
    ['Gravel 3/4"', "m3", *P["gravel"], src_mm],
    ["Ready-mix 3000 psi (21 MPa) 28-day", "m3", 4500, 4800, 5700, "aedoconstruction.com 2026; + ~P1,000/m3 under-load <5 m3, pump P8-15k/pour"],
    ["Site-mixed Class A concrete (materials only)", "m3", *trio(conc_mat), "computed: 9.5 bags + 0.5 m3 sand + 1.0 m3 gravel"],
    ["Long-span pre-painted 0.4 mm (rib)", "lm", 400, 450, 520, "theprojectestimate.com list ~P410/lm; aedo 2026 P480-620/sqm installed"],
    ["Floor tile 60x60 ceramic/porcelain", "sqm", 350, 520, 650, "shop.wilcon.com.ph listings Dec 2026 (P740-1,080/box of 4); aedo 2026"],
    ["Plywood 1/2\" 4x8", "sheet", 450, 600, 700, src_mm],
    ["Latex paint", "gal", 300, 450, 600, src_mm],
    ["Mason / carpenter (Rizal)", "day", 750, 900, 1100, "aedoconstruction.com labor rates, 26 Aug 2026 (prov 650-900, MM 800-1,200)"],
    ["Steelman", "day", 800, 1000, 1200, "same"],
    ["Helper / laborer", "day", 600, 650, 700, "same; NCR minimum wage P755/day reported Jul 2026"],
    ["Pakyaw CHB laying", "sqm", 200, 300, 400, "same"], ["Pakyaw plastering (1 side)", "sqm", 90, 170, 300, "same"],
    ["Pakyaw tile setting", "sqm", 350, 450, 600, "same"], ["Pakyaw concrete works", "m3", 1500, 2000, 2500, "same"],
]
sheet(ws, rows, {1: 40, 6: 90})
wb.save(os.path.join(HERE, "budget-check.xlsx"))
print("\nwrote budget-check.xlsx and budget-check-boq.csv")

# ================================================================ VALUE ENGINEERING & LEAN PLAN
def find(prefix):
    for b in B:
        if b["item"].startswith(prefix): return b
    raise KeyError(prefix)
def direct(prefix, i=M, frac=1.0):
    b = find(prefix); m, l = line_cost(b, i); return (m + l) * frac
FGC = construction_factor("GC", M)          # likely OH&P + contingency
FPK = construction_factor("PAK", M)
tile_rate = sum(find("Floor tiles")["mat"][M:M+1]) + find("Floor tiles")["lab"][M]
VE = [  # option, PHP saved (likely, GC basis unless noted), trade-off, safe?
    ("Pakyaw (labor-only) + owner buys materials direct from Montalban suppliers",
     SUM["GC"]["Likely"]["grand"] - SUM["PAK"]["Likely"]["grand"],
     "Owner must run purchasing, deliveries, theft control; no single-point warranty; needs a trusted foreman + engineer inspections", "SAFE"),
    ("Semi-finished turnover: plain-cement (steel-troweled, sealed) floors; tiles only at toilet floor + shower walls",
     ((TILE_FLR - 12) + (TILE_WALL - 24)) * tile_rate * FGC,
     "Rent ~P500-1,000/mo lower per unit; harder to clean; tile later (P1,050/sqm) when cash allows", "SAFE"),
    ("Two larger units on 2F become ONE 2BR unit (2 units total: 2 toilets, 2 kitchens, 2 meter sets)",
     (direct("Fixtures per unit", frac=1/3) + direct("Per unit: panel", frac=1/3) + direct("Plumbing labor", frac=1/3)
      + direct("Kitchenette", frac=1/3) + direct("Toilet doors", frac=1/3) + direct("Unit main doors", frac=1/3)
      + 20 * (chb4_mat(M) + 280) + direct("Wall tiles", frac=1/3)) * FGC + (7500 + 7000),
     "Lose ~1 rent (P5,750 -> one 2BR at ~P8,500-10,000); fewer vacancies to manage; see roi model 2x40 mix", "SAFE"),
    ("Sub-meters instead of separate utility meters for Units B/C (keep 1 Meralco + 1 Manila Water main + Unit A)",
     2 * 7500 + 2 * 7000 + 8000,
     "Owner must read sub-meters and bill tenants; disputes; contradicts owner decision (separate meters) - can upgrade later", "SAFE"),
    ("No ceiling on 2F (exposed painted purlins over foil/bubble insulation)",
     direct("2F ceiling") * FGC,
     "Hotter and noisier in rain, dust; looks unfinished; add ceiling later (~P45k)", "SAFE"),
    ("Defer garage gate - temporary GI/plywood swing gate until conversion",
     (direct("Garage gate") - 8000) * FGC,
     "Less secure, poor look; gate may never be needed if garage becomes a studio", "SAFE"),
    ("Reduced painting: exterior only on road/alley faces; interior primer + 1 coat",
     direct("Interior/exterior latex", frac=0.35) * FGC,
     "Shorter repaint cycle (2-3 yrs); some walls left plastered only", "SAFE"),
    ("Cheaper roofing: 0.3 mm corrugated GI instead of 0.4 mm pre-painted long span",
     ROOF * 130 * FGC,
     "Rusts sooner, noisier, more laps = more leak points; small saving - NOT recommended", "SAFE (poor value)"),
    ("Thinner/fewer bars, lower concrete class (Class B), smaller/shallower footings, skip soil test or engineer inspections",
     0, "NEAR WEST VALLEY FAULT: collapse risk, permit/occupancy refusal, uninsurable. Never cut.", "UNSAFE - DO NOT"),
    ("Remove 2F slab over garage / use wood floor over garage", 0,
     "Loses fire separation (brief risk #4) and diaphragm action; soft-storey risk", "UNSAFE - DO NOT"),
]

def gf_first_lean(scen, i):
    """GF-first + semi-finished Unit A + temp garage gate + only Unit A & house metered now."""
    mod = {"Floor tiles": 0.16, "Wall tiles": 0.6, "Bedroom doors": 0.0, "Garage gate": 0.25,
           "Interior/exterior latex": 0.6, "Enamel": 0.5, "Driveway": 0.5}
    tot = 0.0
    for b in B:
        if b["item"].startswith("Temporary waterproofing"):
            tot += 60 * (200, 250, 320)[i] * construction_factor(scen, i); continue
        f = b["gf"]
        for k, v in mod.items():
            if b["item"].startswith(k): f *= v
        tot += line_total(b, scen, i) * f
    for name, v, p, gf in SOFT:
        if name.startswith(("Meralco", "Manila Water")): gf = 0.25
        tot += v[i] * gf
    return tot
LEAN = {s: {tag: gf_first_lean(s, i) for i, tag in ((L, "Low"), (M, "Likely"), (H, "High"))} for s in SCEN}

# Shell-only staging (P0 + P1 split): what exactly 1.3M covers
def p1_breakdown(scen, i):
    out = {}
    for b in B:
        if b["phase"] != "P1" or b["item"].startswith("Temporary waterproofing"): continue
        out[b["trade"] + " | " + b["item"]] = line_total(b, scen, i)
    return out

print("\nVALUE ENGINEERING (likely):")
for o, sv, t, sf in VE: print(f"  {sv:>10,.0f}  {sf:18} {o}")
print("LEAN GF-first:", {s: {k: f"{v:,.0f}" for k, v in LEAN[s].items()} for s in SCEN})
pk = p1_breakdown("PAK", M); print("P1 pakyaw likely total", f"{sum(pk.values()):,.0f}")

ws = wb.create_sheet("Value engineering")
sheet(ws, [["Option", "PHP saved (likely)", "Trade-off", "Safety"]] + [[o, round(sv, -2), t, sf] for o, sv, t, sf in sorted(VE, key=lambda x: -x[1])],
      {1: 80, 2: 16, 3: 90, 4: 18})
ws = wb["Phases"]
for s in SCEN:
    ws.append(["ALT: LEAN GF-first (semi-finished Unit A, temp garage gate, meters for Unit A only)", SCEN[s]["name"]]
              + [round(LEAN[s][t]) for t in ("Low", "Likely", "High")] + ["", "", "", "YES" if LEAN[s]["Likely"] <= BUDGET else "no"])
wb.save(os.path.join(HERE, "budget-check.xlsx"))
print("re-saved xlsx with VE + lean plan")
