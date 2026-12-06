# Project Brief — 3-Unit Apartment Building, Rodriguez (Montalban), Rizal

> Single source of truth. Every agent reads this first. Update it when a decision is made.
> Status markers: ✅ decided · ❓ open question · ⚠️ risk/conflict

## Confirmed facts
| Item | Value |
|---|---|
| Location | ✅ Rodriguez (Montalban), Rizal, Philippines |
| Lot | ✅ Road on the front (south) + open alley on the west side → works like a corner lot. **Lot area locked at 60 sqm** (owner decision). Trapezoid, deeper than wide: front 7.5 m, back 5.0 m, depth 9.6 m (see Lot geometry) |
| Flooding | ✅ Owner reports the lot has never flooded |
| Codes | PD 1096 National Building Code + IRR, NSCP 2015, Fire Code RA 9514, Philippine Electrical Code, National Plumbing Code, Rodriguez zoning ordinance |
| Storeys | ✅ **2 levels only**: Ground + 2F. No 3rd floor, no roof deck, no provision for future floors |
| Units | ✅ 3 rental units total |
| Tenants | ✅ Small families |
| Owner | ✅ Lives nearby, not in the building. All 3 units are rentals |
| Garage | ✅ **Open carport for 1 sedan** with a see-through steel gate (grille, sliding — must not swing out into the road). Roofed by the 2F slab, no garage door. **Owner's ground-floor sketch (see Ground floor layout):** carport = the whole front half of the ground floor (~7.5 × 4.8 m, ≈ 33 sqm). L-shaped see-through gate at the south-west corner: **3.75 m on the road side (½ of the front)** + **1.8 m on the alley side (3/8 of the carport's side)**. Clear height ≥ 2.4 m. Depth 4.8 m fits Vios/City/Civic (4.4–4.7 m); a Camry-size car (4.9 m) needs the middle wall moved back ~0.5 m. For the owner's own car for now. **Must be designed to convert later into a rentable room/unit** (plumbing stub-outs, window/door opening that can replace the garage door, floor level, electrical provision) |
| Utilities | ✅ Separate water meter and separate electric meter **per unit** (+ house meter for common areas). City water (Manila Water) is reliable, so no tank or pump |
| Finish level | ✅ Economy rental: lowest cost, low maintenance |
| Budget | ✅ **₱1,300,000 total** (the whole budget, no more money available) |

## Owner decisions that deviate from code (owner accepts the risk)
- ✅ **No setbacks / no open space.** The building may cover the full lot. The owner understands this does not follow NBC Rule VII/VIII.
  - Agents: design to the owner's decision, but **list each code deviation and its consequence** (permit refusal, stop-work order, fines, problems getting an occupancy permit, fire/light/ventilation impact) in `docs/compliance/deviations.md`. Do not keep re-arguing it in every output.
  - With the road on the south and the alley on the west, windows can face 2 open sides. Use those for light and cross-ventilation since there are no side yards.

## Lot geometry (from owner's sketch, 2026-12-01)
```
                 N (back) — neighbour? ❓
            back 5.0 m
        +-------------+
        |              \
        |               \
 alley  |                \   occupied property
 (open  |      LOT        \  (east, firewall —
  path, |     60 sqm       \  no windows)
  west) | west 9.6 m        \ east 9.92 m (slanted)
        |                    \
        |                     \
        +----------------------+
              front 7.5 m
                 ROAD (south, front)
```
**Working dimensions (approximate, for design):**
| Side | Length | Notes |
|---|---|---|
| Front (south, road) | 7.5 m | Widest side |
| Back (north) | 5.0 m | 2.5 m narrower than the front |
| West (alley) | 9.6 m | Straight, square to the road |
| East (neighbour) | 9.92 m | Slanted boundary |
| Depth (road to back) | 9.6 m | Greater than the width, as in the owner's sketch |
| Area | (7.5 + 5.0) ÷ 2 × 9.6 = **60.0 sqm** | |

Shaped to the owner's sketch: deeper than wide (depth ≈ 1.5 × average width), wide front, narrow back, 2.5 m difference.
- **Shape:** trapezoid. Wider at the road and narrower at the back; the east boundary is slanted.
- **Front (south):** faces the road, so garage door and main entry go here. South sun is moderate; use eaves/awnings.
- **West side:** an open path/alley. Windows can go here, but this side gets the hot afternoon sun, so windows need shading (awnings, small windows, louvers).
- **East side:** a neighbour's property. Treat it as a firewall with no openings.
- **Back (north):** ❓ unknown neighbour. Assume a firewall unless the owner says otherwise.
- ✅ **Lot area: 60 sqm (locked by owner).** Design to 60 sqm. The building covers the full lot (no setbacks), so each floor is ~60 sqm. Use the working dimensions above. A relocation survey will confirm the exact corner points before construction.
- Nothing may overhang the alley or the road (balconies, eaves beyond the line) without LGU approval.

## Working assumption for layout (architect to confirm with 2 options)
- **OPTION A (current base design): stair on the east, drawn in `docs/architecture/ground-floor-plan.svg`, `2f-floor-plan.svg` and `concept-minimal.svg`. Latest owner changes, 2026-12-01:**
  - **Ground floor:**
    - ✅ **Unit A is 6.0 m deep** (owner decision).
      - The middle wall is at y 3.45–3.6, so Unit A has no notch and is about 31 sqm net.
      - The kitchen runs along the west wall, under Unit B's T&B, and has an alley window.
      - The bedroom and T&B are at the back, stacked under Unit C's.
      - Unit A's door is at x 4.4–5.2 in the middle wall.
    - ✅ **Tenant stair, the owner's "red-line" corner stair.** It is an L inside the lot, 1.0 m wide, with 17 risers × 0.176 m (floor to floor **3.0 m**):
      - Flight 1 has 5 treads and rises east along the front, x 5.1–6.35, y 0.1–1.1.
      - The corner landing at the front-east is at +1.06 m.
      - Flight 2 has 10 treads and runs up the east firewall, y 1.1–3.6. Its top lands exactly at Unit A's front wall line.
      - A CHB wall runs along the carport sides of both flights, and an open grille covers the 2.4 m of front in front of the stair.
    - ✅ **Front of the building:**
      - The see-through car gate is **4.1 m**, plus a **0.9 m walk-in door** for tenants at the foot of the stair. Both can open together, giving 5.0 m for parking.
      - The 1.8 m alley-side car gate stays.
    - **Tenant path:** tenants walk in by the door and step straight onto the stair. They only cross the carport's front strip, not the parking spot.
    - ✅ **Carport:** about 6.2 × 3.45 m. The sedan parks **parallel to the road**, set back about 1.3 m from the gate.
      - ⚠️ Getting a car in sideways through about 5.0 m is tight. The owner should test it with the actual car and the road width.
    - ❓ The meter bank goes on the stair wall in the carport (MEP to confirm).
    - ⚠️ **Soft storey:** the front is almost all openings (gate, door and grille). The structural engineer must size the front beam and columns and check soft-storey stiffness.
  - **2F (layout from the architect's Option A, refitted to the new stair):**
    - The stair void covers the front-east corner and the east strip up to y 3.6.
    - A landing (about 1.0 sqm) is at y 3.6–4.6. Unit B's door is in the slanted stair wall, and Unit C's door is in the B/C wall.
    - The B/C wall is at y 4.6–4.75. It sits over Unit A, not over a GF wall, so it **needs a beam**.
    - **Unit B (front)** is about **22 sqm net**, with a 5.1 m front. It has a bedroom with road and alley windows, a T&B with an alley window, and a living/kitchenette area.
    - **Unit C (back)** is about **24 sqm net**, with the same layout as Unit A's back half. Its windows face the alley only.
    - Aircon outdoor units sit inside the stair opening, so nothing overhangs. A polycarbonate roof goes over the stair.
    - `docs/architecture/2f-plan.md` has older numbers; the architect must refresh it in Phase 2.
- **Alternative B — stair on the west (alley) side + 2F cantilever terrace** (owner idea, 2026-12-01; drawn in `docs/architecture/alt-b-ground-floor.svg` and `alt-b-2f.svg`). Option A (stair on the east) stays the base design until the owner picks one.
  - **GF:**
    - A straight 1.0 m stair runs inside the lot along the alley wall (x 0.15–1.15, y 0.1–4.1), behind an open grille.
    - The tenant gate is at the front-west corner.
    - The car gate is at the front east of the stair (about 5.8 m), and the alley-side car gate is dropped.
    - The carport is about 6.0 × 3.45 m, with the car parked parallel to the road.
    - Unit A is about 30 sqm net (6.0 m deep), the same as Option A.
  - **2F:**
    - The stair lands on a landing at y 4.1–5.1 on the west.
    - Unit B's door is in its west wall and Unit C's door is in the B/C wall.
    - Unit B is about 25 sqm net and Unit C about 21 sqm net.
    - A ✅ **1.2 m cantilevered terrace/hallway over the alley** (y 4.1–9.45, about 7.4 sqm including the landing) is a shared space for drying clothes. Unit C's alley windows open onto it.
  - ⚠️ **Cantilever over the public alley (owner chose this over keeping it inside the lot):**
    - It needs LGU/OBO approval for a projection over a public way (NBC PD 1096 Rule VII on projections, exact section to be confirmed by `code-compliance`).
    - The alley must be confirmed public and wide enough. Approval may be refused.
    - The structural engineer must design back-span beams into the 2F slab; no posts may stand in the alley.
    - Add it to `docs/compliance/deviations.md`.
- **Option C (3rd iteration): Option A's full-width carport + stair at the back-west + Alternative B's cantilever terrace** (owner request, 2026-12-01; drawn in `docs/architecture/opt-c-ground-floor.svg` and `opt-c-2f.svg`). Options A, B and C are all still open.
  - **GF:**
    - The whole front is carport again: about 7.2 × 3.45 m, with a car gate of about 6.85 m plus the 1.8 m alley-side car gate. The sedan parks parallel to the road with room to spare.
    - A straight 1.0 m stair runs along the alley wall at the back (x 0.15–1.15). Tenants enter through their own 1.1 m gate in the alley wall at the back corner (y 8.35–9.45), then climb south: 16 risers × 0.1875 m and 15 treads × 0.25 m, top riser at y 4.6. An open grille faces the alley.
    - Unit A is still 6.0 m deep but gives up a 1.3 m strip to the stair: **about 25 sqm net** (was about 31 in Option A). Its living-room and bedroom windows open onto the stair opening.
    - The meters are on the middle wall inside the carport.
  - **2F:**
    - The landing is at x 0.15–1.15, y 3.6–4.6. Unit B's door is in the B/C wall and Unit C's door is in its west wall. The landing opens west onto the terrace.
    - **Unit B is about 21 sqm net** (front, 3.3 m deep). **Unit C is about 24 sqm net** (back).
    - ✅ The B/C wall (y 3.45–3.6) sits directly on the GF middle wall, so no transfer beam is needed. The stair wall at x 1.15–1.3 also stacks on both floors.
    - The 1.2 m cantilevered terrace over the alley (y 3.6–9.45, about 8 sqm including the landing) runs beside the open stair, with a railing. It is for drying clothes. Tenants do not need it to reach their units, so an LGU refusal would only remove the terrace.
  - **Things to watch:**
    - ⚠️ The cantilever over the public alley needs LGU approval (same as Alternative B).
    - ⚠️ Tenants walk along the public alley to reach the back gate, so the alley's width, lighting and safety must be confirmed.
    - ⚠️ Unit C's windows, and Unit A's living-room and bedroom windows, face the stair opening rather than open air directly. The stair must stay open to the alley (grille and railing, not solid walls) for these to count as natural light and ventilation under NBC Rule VIII. `code-compliance` must check this.
    - ⚠️ Unit B's T&B is against the firewall and needs an exhaust fan. Its drain drops through the carport in a chase on the firewall.
    - ⚠️ The open GF front is still a soft-storey risk for `structural-engineer`.
- **Option D: Option A + 2F cantilever terraces over the alley** (owner request, 2026-12-01; 2F drawn in `docs/architecture/opt-d-2f.svg`; ground floor identical to Option A's `ground-floor-plan.svg`). Options A, B, C and D are all still open.
  - Everything in Option A stays the same: the red-line corner stair, the 4.1 m car gate plus 0.9 m walk-in door, Unit A about 31 sqm, Unit B about 22 sqm and Unit C about 24 sqm net.
  - Option A's 2F landing is on the east side, so the terrace cannot be a shared hallway. It is split into **two private terraces**, 1.2 m over the alley, separated by a solid privacy screen on the B/C wall line:
    - **Terrace B** (y 0.6–4.6, about 4.8 sqm) is reached through a glass sliding door from Unit B's bedroom, replacing the bedroom's west window.
    - **Terrace C** (y 4.75–9.45, about 5.6 sqm) is reached through a glass sliding door from Unit C's living room, replacing the living window. Unit C's bedroom window also faces it.
    - The terrace starts 0.6 m back from the road line to keep the front corner clear.
  - ⚠️ The cantilever over the public alley needs LGU approval (same as B and C). Tenants do not need it to reach their units.
  - ⚠️ The B/C wall still sits over Unit A and needs a beam (as in Option A). The cantilever needs back-span beams into the 2F slab.
- **Future:** the garage converts into a room added to Unit A or becomes a small 4th studio
- Toilets/kitchens stacked vertically; corner-lot frontage used for windows

## ⚠️ Critical risks
1. **Budget vs scope (biggest issue).** Economy construction in Metro Manila/Rizal costs roughly ₱25,000–35,000 per sqm of floor area. 2 levels × ~60 sqm = ~120 sqm ≈ **₱3.0–4.2M**. ₱1.3M is about one-third to one-half of that.
   - `cost-estimator` must confirm with a real estimate, then show the options: phased build (finish 1–2 units first and rent them out), labor-only contracting ("pakyaw") with owner-bought materials, smaller footprint, bare/semi-finished turnover, cheaper systems.
   - `roi-analyst` must check how many units ₱1.3M can actually finish and what rent they bring.
2. **West Valley Fault.** It runs through the Rodriguez / San Mateo area. `site-geotech` must check the lot's distance to the fault (PHIVOLCS FaultFinder); `structural-engineer` must apply near-fault factors. Do not cut structural cost below the safe minimum to meet the budget.
3. **Soft storey.** The ground floor has a garage opening. Use solid walls on the other sides; keep the garage opening narrow.
4. **Garage fire separation.** Use a concrete slab above the garage and no door from the garage directly into a unit.
5. **No setbacks** (see above): permit and resale risk.

## ❓ Still open
1. Exact lot size and dimensions from the title / relocation survey
2. Which two sides face the roads (N/S/E/W) and the road widths
3. Soil condition (soil test is recommended; the cost-estimator should price it)
4. Timeline: when to start, and the target date to get rent in
5. Is the ₱1.3M cash on hand, or released in tranches?

## Decisions log
| Date | Decision | By |
|---|---|---|
| 2026-12-01 | Philippines, economy rental, 3 units total, garage at ground | Owner |
| 2026-12-01 | Location: Rodriguez (Montalban), Rizal; corner lot ~6 × 10 m, ~60–75 sqm, no flooding | Owner |
| 2026-12-01 | 2 levels only (Ground + 2F), no future floors | Owner |
| 2026-12-01 | No setbacks; owner accepts code deviation risk | Owner |
| 2026-12-01 | Total budget ₱1.3M | Owner |
| 2026-12-01 | Separate water and electric meter per unit; city water reliable | Owner |
| 2026-12-01 | Tenants: small families; owner lives elsewhere; garage for owner's car now, convert to a room later | Owner |
| 2026-12-01 | Lot sketch: road on the south, open alley on the west, neighbour on the east; trapezoid | Owner |
| 2026-12-01 | Working lot dimensions: front 7.5 m, back 5.0 m, depth 9.6 m (60 sqm, deeper than wide, following sketch shape) | Owner |
| 2026-12-01 | Lot area locked at 60 sqm | Owner |
| 2026-12-01 | Ground floor = Unit A + open carport for 1 sedan with see-through gate (3 units total kept) | Owner |
| 2026-12-01 | Ground floor sketch: carport = front half, Unit A = back half; L-gate 3.75 m (road) + 1.8 m (alley) at SW corner | Owner |
| 2026-12-01 | Open-air tenant stair at the front-east with its own tenant gate and grille front, inside the lot line | Owner |
| 2026-12-01 | 2F drawn: architect recommends Option A (B front 22.8 sqm net, C back 24.4 sqm net, landing at stair top) | Architect |
| 2026-12-01 | Option A approved. GF updated: Unit A copies Unit C's layout, its door moves beside the stair, its window splits into two, and a CHB wall goes along the stair | Owner |
| 2026-12-01 | Stair changed to a straight 1.0 m run along the east wall (1.3 m of frontage) so the carport is ~6.2 × 5.1 m; floor to floor 3.0 m; middle wall at 5.1 m | Owner |
| 2026-12-01 | Unit A 6.0 m deep (~30 sqm net); carport 6.2 × 3.45 m with the car parked parallel to the road; front car gate ~6.1 m | Owner |
| 2026-12-01 | Option A stair changed to the owner's red-line corner L-stair (starts at the car's end, walk-in door 0.9 m beside a 4.1 m car gate, top at y 3.6); Unit A ≈ 31, Unit B ≈ 22, Unit C ≈ 24 sqm net | Owner |
| 2026-12-01 | Alternative B drawn: stair on the west side + 1.2 m cantilever terrace over the alley for drying clothes (owner accepts LGU approval risk). Option A vs B not yet chosen | Owner |
| 2026-12-01 | Option C drawn (3rd iteration): full-width carport from A + stair at the back-west entered from the alley + 1.2 m terrace over the alley from B; B/C wall stacks on the GF middle wall (no transfer beam); Unit A ≈ 25, B ≈ 21, C ≈ 24 sqm net. A / B / C not yet chosen | Owner |
| 2026-12-01 | Option D drawn: Option A unchanged + 1.2 m cantilever over the alley as two private terraces (B ≈ 4.8 sqm from its bedroom, C ≈ 5.6 sqm from its living room). A / B / C / D not yet chosen | Owner |
| 2026-12-06 | Owner started a new layout in the planner app on an 8.3 × 8.0 m rectangular lot (66.4 sqm; project "Apartment"). Coordinator completed it as project "Apartment (completed)": ground floor carport + Unit A, 2F Unit B + Unit C, 0.7 m cantilever terraces over the alley. ASSUMPTION: road at the south, alley at the west, east and north walls on property lines. Lot change vs the 60 sqm trapezoid NOT yet confirmed as the real lot | Owner |
| 2026-12-06 | Owner corrected: the building follows the footprint they drew (slanted front wall, from (0,1.1) to (8.3,-0.05) on an 8.3 × 8.0 m box, about 62 sqm) and wants 1 unit on the ground floor + 2 units on the 2nd floor. Coordinator duplicated their project as "Apartment v2" (lot set to that footprint; stair kept; 0.7 m cantilever terraces over the alley). Supersedes "Apartment (completed)" | Owner |
