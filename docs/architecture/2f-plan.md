# 2F Floor Plan: Units B and C (concept design)

Sources: `docs/project-brief.md` (single source of truth), `docs/compliance/deviations.md`, `docs/compliance/envelope-and-permits.md`, `docs/pm/decisions-needed.md`, `docs/architecture/ground-floor-plan.svg`.
Status: preliminary concept for briefing the licensed architect (RA 9266). Not a construction drawing.

## 0. Reference frame and fixed inputs

- Coordinates in metres. Origin (0,0) = lot's **front-west corner**. **x runs east**, **y runs north (towards the back)**.
- **SVG note:** in `ground-floor-plan.svg` the front-west corner is at **px (190, 570)**, not (190, 90). (190, 90) is the **back-west** corner. The conversion is `x = (px − 190)/50`, `y = (570 − py)/50`. All values below use that conversion.
- Lot: west edge x = 0 (straight). Front y = 0. Back y = 9.60. East boundary (slanted): **x_lot(y) = 7.500 − 0.26042·y** (7.50 at the front, 5.00 at the back).
- All walls are CHB 150 mm. Exterior walls sit **inside** the lot line, with the outer face on the line. The slanted east firewall's inner face is **x_in(y) = 7.345 − 0.26042·y**. This is offset 0.155 m horizontally, which equals 0.150 m measured perpendicular to the wall.
- 2F finished floor level (FFL) = GF FFL + 3.15 m. Clear ceiling ≥ 2.40 m is required on 2F (NBC Sec. 805). The design targets 2.70 m.
- Stair (fixed, from the GF SVG). Flight 1: 6 treads × 0.25, x 4.60–6.10, y 0.10–1.10, rising east. GF landing: x 6.10 → firewall, y 0.10–1.10, at +1.225 m (after 7 risers). Flight 2: 10 treads × 0.25, y 1.10–3.60, rising north. It runs **parallel to the slanted firewall**, between the firewall inner face and the line **x = 6.295 − 0.26042·y**, which gives 1.05 m horizontal width (1.02 m clear perpendicular). It arrives at 2F at **y = 3.60**, spanning x 5.358–6.408. 18 risers in total (7 + 11).

## 1. Two layout options

Both options share the same shell. Both use the same stair void, the same 1.05 × 1.125 m landing at the stair top, and the same B/C demising wall at **y = 4.80**. That wall sits directly over the GF middle wall/beam, so it needs no transfer beam. The options differ in where the wet areas go.

### Option A: "West wet wall" (RECOMMENDED)
- **Unit B (front):** bedroom in the SW corner (windows S + W). Living room on the south. T&B in B's NW corner, with a small alley window. Kitchenette along the demising wall, back to back with C's kitchenette.
- **Unit C (back), and Unit A below it, identical:** kitchenette at the SW, along the demising wall. Living/dining in the middle with a west window. Bedroom at the NW with a west window. T&B in the NE corner against the two firewalls (exhaust fan).
- **Stacks:** (1) **West stack** at (1.70, 4.975), in C's sink cabinet, continuing down in A's sink cabinet. It serves C and A kitchens, B's T&B and B's kitchen. (2) **NE stack** at (4.70, 9.33). It serves C's T&B directly over A's T&B.

| Pros | Cons |
|---|---|
| Kitchens (the main fire source) sit **away from the only exit stair**. The stair-side wall carries only B's entry door. | C's and A's living window is limited to 1.2 m wide, because the kitchenette and bedroom take the rest of the west wall. |
| One wall (y = 4.80, x 0.15–2.15) collects 3 kitchen sinks + 1 T&B: one stack, hidden in A's and C's cabinets, so **no pipes in the carport**. | B's T&B uses 1.8 m of B's alley frontage. |
| B's T&B gets a natural window (no exhaust fan). C's kitchenette is next to its window, which helps clear cooking smoke. | B's T&B sits over the carport. Its WC/shower drains must run across the demising wall into the west stack, which needs a **150 mm slab recess** (or a 150 mm step-up) under B's T&B. |
| C sits exactly over A (same walls, same wet areas), which gives the cheapest plumbing and the simplest framing. | 2 stacks (west + NE). The NE stack needs a ~9 m sewer run under A's floor to the septic at the front. Any back unit would need this. |
| Landing is only **1.18 sqm net**. Both unit doors open straight off it, with ≤ 1.2 m travel to the stair top. | |

### Option B: "Stair-side wet core"
- **Unit B:** T&B and kitchenette against the diagonal stair wall (W7). B's bedroom and living room take the whole S + W frontage. B's T&B gets a louvre into the open-air stair void.
- **Units C/A:** kitchenette along the slanted east firewall, north of the entry. T&B in the NE corner. Living at the SW (west window up to ~2.4 m wide). Bedroom at the NW.
- **Stacks:** (1) B's stack inside a GF CHB wall under the stair. (2) A/C NE stack serving both kitchen and T&B.

| Pros | Cons |
|---|---|
| Follows rule D7 strictly: every wet area is on a firewall or the stair wall. All of B's and C's habitable rooms get the best window frontage. | **B's kitchen and T&B vent are right against the only exit stair.** A cooking fire or vent opening next to the escape route needs protected openings under RA 9514 and will likely be flagged. |
| C/A living gets a wider west window. | C's and A's kitchenette has no window, so it needs a hood or exhaust ducted through the roof. |
| B's stack is hidden in the GF stair wall, close to the septic. | C's counter along the slanted firewall narrows C's foyer to ~0.9 m and then ~0.6 m beside the counter. Circulation is cramped. |
| | B's T&B and kitchen still sit over the carport and need the same slab recess. Plumbing cost is equal to Option A or higher. |

**Recommendation: Option A.** It keeps fire sources away from the single exit, puts one shared wet wall on the GF beam line with no carport pipes, and gives B's T&B a natural window. Its one weakness, the narrower C/A living window, still meets NBC Sec. 808 (see Section 4).

## 2. Recommended Option A: room schedule

| Unit | Room | Size (m, inner faces) | Area (sqm) |
|---|---|---|---|
| B | Bedroom | 2.85 × 2.625 (x 0.15–3.00, y 0.15–2.775) | 7.48 |
| B | T&B | 1.50 × 1.80 (x 0.15–1.65, y 2.925–4.725) | 2.70 |
| B | Living / dining / kitchenette / foyer (L-shape) | ~2.4–2.7 wide south part + 3.3 × 1.8 north part | 11.55 |
| B | Interior partitions | | 1.12 |
| **B** | **Net (inside walls)** | | **22.84** |
| C | Bedroom | 2.90 × 2.40 (x 0.15–3.05, y 7.05–9.45) | 6.96 |
| C | T&B (trapezoid) | 1.30 deep × 2.02→1.68 wide (x 3.20→firewall, y 8.15–9.45) | 2.41 |
| C | Living / dining / kitchenette / foyer / wash-storage nook | open trapezoid, 5.93 wide at south | 13.88 |
| C | Interior partitions | | 1.13 |
| **C** | **Net (inside walls)** | | **24.38** |
| Common | Landing at stair top | 1.05 × 1.125 | 1.18 net / 1.45 gross |
| Common | Stair void (flight 1 + GF landing + flight 2) | polygon, see Section 5 | 5.49 net / 6.04 gross |

## 3. Unit areas

| | Net (inside walls) | Gross (to lot line / outer faces, centreline of demising wall) |
|---|---|---|
| **Unit B** (front) | **22.8 sqm** | **25.5 sqm** |
| **Unit C** (back) | **24.4 sqm** | **27.0 sqm** |
| Landing + stair void | 6.7 sqm | 7.5 sqm |
| **2F total** | | **60.0 sqm** (check: 25.51 + 27.00 + 1.45 + 6.04) |
| Unit A (GF, proposed identical to C) | 24.4 sqm | 27.0 sqm |

C is 1.5 sqm larger gross than B. I kept it that way because moving the demising wall off y = 4.80 would lose the alignment with the GF beam. C also has only one window wall, so the extra area offsets that.

## 4. Code checks (recommended option)

| Item | Requirement | B | C |
|---|---|---|---|
| Habitable room size (NBC Sec. 806) | ≥ 6.00 sqm, least dimension ≥ 2.00 m | Bedroom 7.48, 2.625 ✓. Living 11.55 ✓ | Bedroom 6.96, 2.40 ✓. Living 13.88 ✓ |
| Kitchen (Sec. 806) | 3.00 sqm, least dimension 1.50 m (within the living space) | Kitchen zone x 1.80–4.10 × y 3.0–4.725 ≈ 3.9 sqm ✓ | x 0.15–2.75 × y 4.875–6.4 ≈ 4.0 sqm ✓ |
| T&B (Sec. 806) | ≥ 1.20 sqm, least dimension ≥ 0.90 m | 2.70, 1.50 ✓ | 2.41, 1.30 ✓ |
| Windows, habitable (Sec. 808) | ≥ 10% of floor area and ≥ 1.00 sqm | Bedroom 1.80 + 1.00 ✓. Living 1.32 ≥ 1.16 ✓ | Bedroom 1.21 ✓. Living 1.44 ≥ 1.39 ✓ (tight: do not shrink) |
| T&B ventilation (Sec. 808/809) | ≥ 1/20 of area and ≥ 0.24 sqm, or ducted exhaust | Window 0.36 sqm ✓ | Exhaust fan ducted through roof ✓ |
| Ceiling (Sec. 805) | ≥ 2.40 m on 2F | Target 2.70 | Target 2.70 |
| Stair landing (NBC Sec. 1207) | depth ≥ stair width | 1.125 ≥ 1.05 ✓. Both unit doors swing **into the units**, so the landing stays clear | |
| Stair headroom | ≥ 2.0 m above every nosing | The whole stair (both flights + GF landing) is under the void, open to the roof. Lowest headroom is ≈ 2.9 m at the top tread (to roof framing) ✓ | |
| Windows only on S/W, no outswing over road/alley (D3/D4/D6) | | All windows on W1 (south) / W2 (west), sliding or awning **inside the line**, grilles inside ✓ | ✓ |

## 5. COORDINATES TABLE: Option A (for drawing)

All in metres, origin at front-west corner. "Face" means the wall face. Slanted values are rounded to 3 decimals.
Helper lines: firewall inner face `x_in(y) = 7.345 − 0.26042·y`. Stair wall W7 east face `x_7E(y) = 6.295 − 0.26042·y`, west face `x_7W(y) = 6.140 − 0.26042·y`.

### 5.1 Walls (all CHB 0.15 m). Polygons are listed corner by corner.

| ID | Type | Description | Polygon / rectangle |
|---|---|---|---|
| W1 | Exterior | South (road) wall of Unit B | x 0.000–4.600, y 0.000–0.150 |
| W2 | Exterior | West (alley) wall, full depth | x 0.000–0.150, y 0.000–9.600 |
| W3 | Exterior, firewall | North firewall (no openings) | (0.000,9.450) (5.039,9.450) (5.000,9.600) (0.000,9.600) |
| W4 | Exterior, firewall | East slanted firewall (no openings), outer face on lot line | (7.500,0.000) (5.000,9.600) (4.845,9.600) (7.345,0.000) |
| G1 | Steel grille (not CHB) | Front of the stair void at 2F, from 2F floor up to the roof beam, continuing the GF grille | x 4.600–7.500, y 0.000–0.050 |
| W5 | Interior (void edge) | B wall, west side of void over flight 1 | x 4.450–4.600, y 0.150–1.250 |
| W6 | Interior (void edge) | B wall, north side of flight 1 | (4.450,1.100) (6.009,1.100) (5.970,1.250) (4.450,1.250) |
| W7 | Interior (void edge + landing) | Diagonal stair wall, parallel to firewall. B's east wall and the landing's west wall | (5.854,1.100) (6.009,1.100) (5.065,4.725) (4.910,4.725) |
| W8 | Interior, party wall | B/C demising wall (over GF middle wall/beam at y = 4.80) | (0.150,4.725) (6.115,4.725) (6.076,4.875) (0.150,4.875) |
| W9 | Interior | B: bedroom N wall = T&B S wall | x 0.150–3.150, y 2.775–2.925 |
| W10 | Interior | B: bedroom E wall | x 3.000–3.150, y 0.150–2.925 |
| W11 | Interior, wet wall | B: T&B E wall | x 1.650–1.800, y 2.925–4.725 |
| W12 | Interior | C: bedroom S wall | x 0.150–3.200, y 6.900–7.050 |
| W13 | Interior, wet wall | C: bedroom E wall = T&B W wall | x 3.050–3.200, y 7.050–9.450 |
| W14 | Interior | C: T&B S wall | (3.200,8.000) (5.262,8.000) (5.223,8.150) (3.200,8.150) |

### 5.2 Stair void, landing, guard and handrails (2F level)

| Item | Coordinates | Notes |
|---|---|---|
| **Stair void outline** (open to roof) | (4.600,0.000) → (7.345,0.000) → (6.408,3.600) → (5.358,3.600) → (6.009,1.100) → (4.600,1.100) → close | Edges: front = G1. East = firewall face. Diagonal = W7 east face. y 1.10 = W6 south face. x 4.60 = W5 east face. The y 3.60 edge = top riser (stair arrival). |
| **Landing** (2F floor) | (5.358,3.600) (6.408,3.600) (6.115,4.725) (5.065,4.725) | 1.05 × 1.125 = 1.18 sqm net |
| **Guard** | The void is enclosed at 2F by W5, W6, W7 (full-height walls) and G1 (full-height steel grille, 100 mm max gaps). The only open edge is the arrival at y = 3.60, which is the stair itself. | Any part of G1 within 1.07 m above an adjacent tread/landing must be non-climbable (vertical bars). |
| Handrail 1 | On the firewall inner face, flight 2: from (7.059,1.100) to (6.408,3.600), extended 0.30 m onto the landing to (6.330,3.900); height 0.90 m above nosing | |
| Handrail 2 | On the W7 east face, flight 2: from (6.009,1.100) to (5.358,3.600), extended to (5.280,3.900) | Above 2F floor level, W7 is the wall. Below it, see the GF stair wall hand-off. |
| Light roof over stair | The main roof continues over the void. Use 2 translucent twin-wall polycarbonate sheets within the roof run over x 4.6–7.3, y 0–3.6 | No eave beyond the front line |

### 5.3 Doors (height 2.10 m)

| ID | Wall | Position (clear opening) | Width | Swing |
|---|---|---|---|---|
| D-B | W7 | Along the slanted wall from y 3.720 to y 4.495. West-face points (5.171,3.720)–(4.969,4.495); east-face points (5.326,3.720)–(5.124,4.495) | 0.80 | **In-swing into B**. Hinge at the north jamb (y 4.495). Open leaf points WSW to about (4.195,4.293). Solid-core, self-closing (fire-safety to confirm rating). |
| D-C | W8 | x 5.150–5.950 | 0.80 | **In-swing into C** (north). Hinge at the west jamb (x 5.150). Open leaf lies along x ≈ 5.15, y 4.875–5.675. Solid-core, self-closing. |
| D-B1 (B bedroom) | W10 | y 1.950–2.650 | 0.70 | In-swing into bedroom (west). Hinge at the north jamb (y 2.650). Open leaf lies along y ≈ 2.65, x 2.30–3.00. |
| D-B2 (B T&B) | W11 | y 3.000–3.700 | 0.70 | In-swing into T&B (west). Hinge at the south jamb (y 3.000). Open leaf lies along W9, x 0.95–1.65. PVC door. |
| D-C1 (C bedroom) | W12 | x 2.250–2.950 | 0.70 | In-swing into bedroom (north). Hinge at the east jamb (x 2.950). Open leaf lies along W13, y 7.05–7.75. |
| D-C2 (C T&B) | W14 | x 3.750–4.450 | 0.70 | In-swing into T&B (north). Hinge at the west jamb (x 3.750). Open leaf lies along x ≈ 3.80, y 8.15–8.85. PVC door. |

### 5.4 Windows (aluminium sliding or awning, flush in the wall, nothing opens out past the lot line, grilles inside)

| ID | Room | Wall | From–to | Sill / head | Area |
|---|---|---|---|---|---|
| WB1 | B bedroom | W1 (south) | x 0.600–2.100 | 0.90 / 2.10 | 1.80 sqm |
| WB2 | B bedroom | W2 (west) | y 1.100–2.100 | 1.10 / 2.10 | 1.00 sqm (keep small: west sun) |
| WB3 | B living | W1 (south) | x 3.250–4.350 | 0.90 / 2.10 | 1.32 sqm |
| WB4 | B T&B | W2 (west) | y 3.800–4.400 | 1.50 / 2.10 | 0.36 sqm, frosted awning |
| WC1 | C living | W2 (west) | y 5.600–6.800 | 0.90 / 2.10 | 1.44 sqm |
| WC2 | C bedroom | W2 (west) | y 8.150–9.250 | 1.00 / 2.10 | 1.21 sqm |
| (option) | B living, high louvre | W7, above D-B | same span as D-B, 2.20–2.60 high | | Cross-ventilation into the open stair void. Fire-safety to accept or delete. |

### 5.5 Fixtures and furniture

| Unit | Item | Coordinates (footprint) | Notes |
|---|---|---|---|
| B | Bed, double 1.4 × 1.9 | x 0.600–2.000, y 0.875–2.775 | Headboard on W9 |
| B | Built-in closet | x 2.400–3.000, y 0.150–1.350 | 0.60 deep |
| B | WC | x 0.150–0.850, y 3.250–3.650 (centre 0.50, 3.45), facing east | Tank on W2. 0.525 m from W9 face to WC centreline |
| B | Lavatory (wall-hung) | x 1.200–1.650, y 3.800–4.250, on W11 | |
| B | Shower zone | x 0.150–1.200, y 3.850–4.725. Floor drain at (0.65, 4.30) | Curtain. Head on W8. |
| B | Kitchen counter (sink + 2-burner) | x 1.800–3.550, y 4.125–4.725 (0.60 deep) | Sink bowl x 1.95–2.45 (centre 2.20, 4.425). Stove x 2.90–3.50. Drains through W8 to the west stack |
| B | Refrigerator spot | x 3.550–4.100, y 4.100–4.725 | |
| B | AC indoor unit | High on W10 (bedroom side), y 0.40–1.20 | |
| B | **AC outdoor unit** | On the W5 east face, in the stair void: x 4.600–4.900, y 0.250–1.050. Bottom at 2F FFL + 0.30 (= GF +3.45) | Inside the lot line, discharges through G1 to the road. Headroom over flight 1 treads 1–2 ≥ 3.1 m |
| C | Bed, double 1.4 × 1.9 | x 1.150–3.050, y 8.050–9.450 | Headboard on W13, long side on W3. Bunk alternative in the same footprint |
| C | Built-in closet | x 0.150–1.350, y 7.050–7.650 | |
| C | WC | x 3.200–3.900, y 8.800–9.200 (centre 3.55, 9.00), facing east | Tank on W13. 0.45 m from W3 face to WC centreline |
| C | Lavatory (wall-hung) | x 3.200–3.650, y 8.200–8.650, on W13 | |
| C | Shower zone | x 4.250 → firewall face, y 8.300–9.450 (0.63–0.93 wide). Floor drain at (4.60, 8.95) | |
| C | NE stack / chase | Centre (4.70, 9.33), chase x 4.55 → firewall, y 9.20–9.45 | Ducted exhaust fan in the T&B ceiling, up through the roof |
| C | Kitchen counter (2-burner + sink) | x 0.150–2.150, y 4.875–5.475 | Stove x 0.25–0.85. Sink bowl x 1.05–1.55 (centre 1.30, 5.175) |
| C | **West stack** (in sink cabinet) | x 1.600–1.800, y 4.875–5.075 (centre 1.70, 4.975) | Continues down inside A's sink cabinet. Collects B T&B, B sink, C sink, A sink |
| C | Refrigerator spot | x 2.150–2.750, y 4.875–5.500 | |
| C | Washing-machine spot (nook) | x 4.450–5.050, y 7.350–7.950 | Drains to the NE stack through W14 |
| C | AC indoor unit | High on W13 (bedroom side), y 7.20–8.00 | |
| C | **AC outdoor unit** | On the W6 south face, in the stair void: x 5.150–5.950, y 0.800–1.100. Bottom at GF +3.45 | Line set ~9 m through the ceiling space over the landing. Headroom over flight 1 treads 3–6 ≥ 2.40 m |

### 5.6 GF consequences (proposed; the GF SVG needs updating)

| Item | Coordinates | Why |
|---|---|---|
| Unit A plan | **Identical to Unit C** (same W12/W13/W14 partitions, kitchenette x 0.15–2.15 on the middle wall, T&B NE, bedroom NW) | Wet areas stack exactly |
| Unit A door | Move from x 3.90–4.80 to **x 5.150–5.950** in the middle wall (directly under D-C) | Clears A's kitchen counter. The door opens off the sheltered pocket under the 2F landing, away from the car (car at x 0.9–2.7) |
| Unit A windows | Split the current single window (y 6.0–8.6) into living **y 5.60–6.80** and bedroom **y 8.15–9.25** | Matches the C layout |
| GF stair wall (recommended) | CHB 150 under W6 (x 4.60–6.01, y 1.10–1.25) and under W7 from y 1.10 to 3.60 | Supports W6/W7 with no long void beams, acts as the stair guard on the carport side, separates the only exit from the car (fire), and gives a meter-bank wall on the carport side. Leaves the pocket y 3.60–4.80 open for A's door. |

## 6. ASCII sketch (schematic, not to scale; north up)

```
                         NORTH  (firewall W3, no openings)
 y 9.60  +=============================+
         |                  |  T&B C   \
         W  BEDROOM C       | WC  [sh] *\   * = NE stack
 (WC2)   W  2.90x2.40       |lav        \
         W   [bed 1.4x1.9]  +--D-C2------\  y 8.0
         |                  | nook [WM]   \
 y 7.0   +[closet]--D-C1----+              \
         W                                  \   EAST
 (WC1)   W    LIVING / DINING  C             \  (slanted firewall W4,
         W                                    \   no openings)
         |[stove  sink]*[fridge]       D-C     \
 y 4.80  +=============*==================/  /===+   <- W8 on GF beam line
         |  T&B B |[sink  stove][fr]  D-B/LAND./
 (WB4)   W [sh]lav|  kitchen / dining   /  ^   /
         |   WC   D-B2                 /   |  /
 y 2.85  +--------+-----+             / FL.2 /
         W              | LIVING  B  /  up  /
 (WB2)   W  BEDROOM B   D-B1        / VOID /
         W  2.85x2.63   |          / [AC-C]
         W   [bed]      |  +------/------+/
         |    [closet]  |  |[AC-B] FLIGHT 1 -> landing
 y 0.00  +==[ WB1 ]=====+[WB3]+.......grille G1........+
         x=0           3.0  4.6                       7.5
                         SOUTH  (ROAD)
```

## 7. Finish schedule (economy, low maintenance)

| Space | Floor | Walls | Ceiling |
|---|---|---|---|
| Bedrooms, living/dining | 60×60 ceramic, matte (VE: steel-trowelled plain cement, sealed) | CHB + plaster, latex flat paint (2 coats) | 4.5 mm fibre-cement board on metal furring, painted. 2.70 m clear |
| Kitchenette | Same as living | Counter: CHB/RC base, ceramic-tile top, 0.60 m tile backsplash | Same |
| T&B | 30×30 non-skid ceramic, falls to drain. 150 mm slab recess in B | 30×60 wall tile to 1.80 m (full height in the shower zone), semi-gloss paint above | Moisture-resistant fibre-cement or PVC ceiling panels. Exhaust fan in C |
| Landing + stair | Steel-trowelled concrete with non-slip nosing strips | Plaster + elastomeric exterior paint (the stair is wetted by blown rain) | Roof underside. Polycarbonate sheets over the void |

Key material options (2F):

| Element | Option 1 | Option 2 | Option 3 | Pick |
|---|---|---|---|---|
| Windows | Aluminium sliding, clear glass (~₱3,500–4,500/sqm). Durable, low maintenance | uPVC sliding (~₱6,000–8,000/sqm). Better seal, costlier | Steel jalousie/louvre with glass blades (~₱2,500/sqm). Cheapest, leaks in typhoons | Aluminium. Awning type for WB4 |
| Unit entry doors | Solid-core flush wood (~₱6–8k installed) | Steel door (~₱10–14k). Fire-resistant, secure | Hollow-core (~₱3k). Not suitable for unit separation | Solid-core (fire-safety may require steel) |
| Floor | Ceramic 60×60 (~₱1,050/sqm laid) | Vinyl plank (~₱700/sqm). Not good with wet mopping | Plain cement (~₱150/sqm) | Ceramic. Plain cement as VE fallback |

## Assumptions
- Stair geometry follows the GF SVG. Flight 2 is parallel to the slanted firewall at 1.05 m horizontal width. Total of 18 risers (7 to the GF landing at +1.225, then 11 to 2F).
- Exterior walls are inside the lot line. Firewall inner face is `7.345 − 0.26042·y`.
- The SVG origin is px (190,570) (front-west). The task statement's (190,90) is the back-west corner.
- 2F slab underside ≈ +3.00, beams ≈ 0.40 deep. That is why the whole stair, including the GF landing at +1.225, must sit under the void.
- The alley is public and ≥ 3 m wide, so the west windows are legal (D6, unverified).
- AC outdoor units are 1 HP inverter splits, about 0.75 W × 0.55 H × 0.28 D.
- Economy finishes and prices are indicative. The cost-estimator owns the numbers.
- Interior partitions are drawn at 150 mm as instructed. 100 mm CHB would save cost and slab load (see hand-offs).

## Open questions
1. Owner: OK to move Unit A's door from x 3.90–4.80 to x 5.15–5.95, so A is entered from the pocket under the stair landing?
2. Owner: AC outdoor units inside the stair void (recommended, no overhang) or in a recessed west-wall niche with a louvre (takes ~0.3 sqm from each unit)?
3. Fire-safety: is the optional louvre above D-B (into the open-air stair) acceptable? Do unit entry doors need to be fire-rated or self-closing?
4. Code-compliance: does C's living window at 1.44 sqm against a 1.39 sqm minimum have enough margin, given that the OBO may count the kitchenette area differently?
5. Blown rain at the front grille G1 (no eave allowed over the road): accept a wet stair with non-slip finish and a drain, or add polycarbonate panels to the upper half of G1?

## Hand-offs to other agents
- **structural-engineer:** Beam lines under every 2F wall: y = 0, x = 0, y = 4.80 (W8 over the GF middle wall), y = 9.60, the slanted east line, and the void edges: x = 4.60 (y 0–1.10), y = 1.10 (x 4.60–6.01), the diagonal from (6.01,1.10) to (≈5.00,4.80) under W7, and y = 3.60 (landing edge, x 5.36–6.41). Suggested posts at (4.53,1.18) and (5.93,1.18), plus the GF stair wall (Section 5.6) under W6/W7. W9–W11 and W12–W14 sit on slab: allow the line load or use 100 mm CHB. 150 mm slab recess under B's T&B (x 0.15–1.80, y 2.925–4.725). Soft-storey check: the GF stair wall adds N–S stiffness near the east side.
- **mep-engineer:** West stack at (1.70, 4.975) in A's/C's sink cabinets. It collects B's WC, shower and lavatory (via the recess, through W8) and B, C and A sinks. NE stack at (4.70, 9.33) serves C over A (T&B + washing machine). Exhaust fan for C/A T&B, ducted through the roof. Condensate drains for the 2 AC units in the stair void. Separate meters per unit on the GF stair wall (carport side).
- **fire-safety:** Single open-air stair. Both unit doors open off a 1.18 sqm landing, ≤ 1.2 m from the stair top. Farthest point in C (NW bedroom) to D-C ≈ 7 m, then ≈ 7 m of stair to the tenant gate. Kitchens are away from the stair. Please confirm door ratings, the optional louvre, the AC units in the void (they stay above headroom and do not reduce stair width), and the GF stair-to-carport separation wall.
- **code-compliance:** Check the room sizes and windows in Section 4 (NBC Secs. 805–808). Windows only on S/W, with no outswing. C's living window margin is tight.
- **cost-estimator:** 2F walls per Section 5.1. 6 windows ≈ 7.1 sqm. 2 entry doors, 2 bedroom doors, 2 PVC T&B doors. 1 slab recess. 2 stacks. 2 polycarbonate roof sheets. The GF stair wall is optional but recommended.
- **project lead:** Update `ground-floor-plan.svg` per Section 5.6 (Unit A door, Unit A windows, GF stair wall, Unit A = mirror of C). A roof plan (single slope to the front parapet box gutter, typhoon strapping, polycarbonate over the stair) is the next architect deliverable.
