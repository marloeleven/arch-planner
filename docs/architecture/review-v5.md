# Review: Apartment v5 (planner project apartment-v5-61e6)

Read from the project JSON only (the file is unchanged). Coordinates are metres, x east, y north, road at y=0. Areas are net, measured from the room polygons. Door swing direction (`side`) is not fully readable from the data, so swing remarks are marked "check".

## Room summary
| Unit | Bedroom | Living/dining/kitchen | CR | Total net |
|---|---|---|---|---|
| A (GF) | 3.2 x 2.3 = 7.3 sqm | about 20.7 (L-shape) | 1.78 x 1.48 = 2.6 | about 30.6 |
| B (2F front) | 3.3 x 2.9 = 9.7 | about 16.8 (snake-shaped) | 1.58 x 1.35 = 2.1 | about 28.6 |
| C (2F back) | 3.4 x 2.3 = 7.7 | about 16 (dead-end band plus deep room) | 1.78 x 1.48 = 2.6 | about 26.3 |

Owner rules check: enclosed bedroom, CR reachable without the bedroom, and a dining table are met in all three units. Bedrooms are above 6 sqm. Stack: the A and C CRs line up exactly. The B CR sits over the carport.

## Priority 1 (fix before anything else)
1. **2F stair landing and doors do not work (stair, door swing).**
   - The stair top is at y 3.86. The inside face of the B/C wall is at y 4.37. That leaves only 0.51 m for Unit B's 0.8 m door on the x=7.15 wall.
   - The door as drawn (y 3.5-4.3) puts its south 0.36 m beside the top treads, which are 0.2-0.35 m below the floor. That is an awkward step beside an open door.
   - Both doors (B east, C north) open off a 1.0 x 1.0 m landing. If either leaf swings into the landing, they clash, and they block the stair top (check `side`).
   - Fix, preferred: shorten flight 2 by about 0.3 m (tread 0.22 instead of 0.25, top at y 3.55). Move B's door to y 3.6-4.4 and make both doors swing into the units. Tread/riser limits need confirming by `code-compliance` (do not go below the NBC minimum tread).
   - Fix, alternative: move the B/C wall and its beam north to y 4.65. This costs C 0.2 m in an already tight band (see P2-6).
   - Also draw a landing light or window. At present the landing is a dark box between three walls.
2. **Unit A bedroom has no window to the outside (light and ventilation).**
   - Its only window (v008, x 5.4-6.6) opens into the carport, 0.05 m from the nose of the parked car. It brings in exhaust, gives poor light and has no privacy from the see-through gate.
   - This also conflicts with the garage-to-bedroom separation in the brief (risk 4). `fire-safety` and `code-compliance` should see it.
   - Fix: swap the A layout.
     - The bedroom goes to the NW corner (x 0.075-3.2, y 4.075-6.4, about 7.1 sqm). It keeps the alley window (y 4.8-6.0) and gets the carport window at x 0.9-2.1 as a second opening.
     - The kitchen counter moves to the back strip (x 4.5-6.3, y 7.3-7.9), directly under C's counter and next to the CR wet wall. This also saves plumbing (see P2-7).
     - Living and dining occupy the middle and use the alley door. Make that door half-glazed or louvred, and add a 0.6-0.9 m window in the alley wall at y 6.4-7.0 if the structure allows.
   - Check before the swap: the bedroom door moves to x 3.3, y about 5.4 and must not clash with the bed.
3. **Windowless wet rooms and kitchens (ventilation).**
   - A, B and C CRs have no openable window because they sit on the neighbour or internal walls. B and C kitchens are 4-6 m from the nearest window.
   - Provide a ducted exhaust fan per CR, run up through the roof (2F units) or through a 0.15 m vent chase (GF). A cooker hood or wall fan is needed at B and C counters.
   - Under the NBC Rule VIII, mechanical ventilation is normally the accepted substitute. `mep-engineer` and `code-compliance` to confirm the section.
4. **C bedroom: bed blocks the terrace slider, and the west wall is nearly all opening.**
   - The slider (y 5.7-6.9) faces the bed (x 0.3-1.7, y 5.85-7.75), leaving 0.22 m of clear floor. The slider is unusable as a door.
   - Slider plus window (y 7.05-7.85) leave a 0.15 m wall pier between them. The west wall is 2.15 m of opening in 2.3 m of wall, which is not structurally sound (column or lintel problem).
   - Fix: make the bedroom slider a window (1.2 x 1.2, sill 1.0) and keep C's terrace access through the living slider (y 4.6-5.5). Move the bed head to the back wall (y 7.9, x 0.3-1.7 is fine) and put the slider-height window in the pier-free zone.
   - Alternative: slider only, with the window deleted and the bed moved east.

## Priority 2
5. **WC in direct line of sight from the door (privacy).**
   - A and C: the door at x 6.4, y 7.05-7.75 faces the toilet at y 7.1-7.5. The dining table is in view.
   - B: the door at y 2.25-2.95 faces the toilet at y 2.4-2.8.
   - Fix: place the door at the end of the wall (A and C: y 6.55-7.25) and put the WC beside or behind it, with the shower or lavatory in the sight line.
   - No shower, lavatory, sink or fridge are drawn in any unit. Add them, because the CR sizes (2.1-2.6 sqm) are tight once a 0.9 x 0.9 shower is added.
   - A and C CR door (0.7 m): the C counter ends at x 5.8, only 0.55 m from the door plane. If the door swings out, it hits the counter. Check, and pull the counter 0.3 m west or make the door swing in.
6. **B vs C fairness (orientation and ventilation).**
   - B has two exposures (south road and west alley), cross-ventilation, the larger bedroom (9.7 vs 7.7) and the larger living area (16.8 vs 16).
   - C has one exposure only (west). The living room is 3.5-6.3 m from its only opening, with no cross-ventilation. The 1.03 m wide band (x 0.075-3.55, y 4.52-5.55) is just a passage to the slider.
   - C has the larger CR (2.6 vs 2.1), more privacy and quiet.
   - Fix: both units are on the top floor, so give C roof relief: a ridge or turbine vent, a polycarbonate skylight panel over the deep zone, and vent grilles above the interior doors for through-flow.
   - Also expect a rent difference, with C cheaper by some amount for `roi-analyst` to set.
   - Move C's bedroom wall w026 from y 5.6 to about y 5.2. This turns the dead band into bedroom and gives C an enclosed 9.7 sqm bedroom; the living slider is then reached via the main room instead of the band. Check the slider position (it would need to move to y 5.6-6.5).
7. **Plumbing stacks (efficiency).**
   - B's CR (x 5.5-7.1, y 1.95-3.3) is over the carport. Its drain needs a boxed chase on the east wall (x 7.15) down through the carport, and the B counter has no wet wall beneath it.
   - Fix: keep B's CR by the east wall and put B's sink on the CR's north wall (y 3.35). Take one boxed chase at x 7.1-7.15 y 3.3-3.8 down to the septic route.
   - For A and C, group the kitchens at x 4.5-6.3 back strip, so one wet wall serves both CRs and both kitchens.
8. **Terrace use and the B/C division (terrace, privacy).**
   - The division is at y 4.05 but the B/C wall is at y 4.445. Terrace C therefore runs 0.4 m past B's living window (v035, y 3.35-4.25), and B's window straddles the division. C's tenants can stand in front of B's window.
   - Fix: move the division to y 4.445 (in line with the B/C wall, made 1.8 m solid and run to the rail) and shift B's window to y 3.4-4.2.
   - B reaches its terrace only through the bedroom slider. Wet laundry goes through the bedroom. Turn B's west window into a 0.9 m slider at y 3.3-4.2 (living side) so laundry does not pass through the bedroom.
   - At 0.7 x 3.9 m (about 2.8 sqm each) the terrace is for drying only, not sitting. Give it a roof or deep eave (at least 0.6 m beyond the rail) so clothes dry in rain and the west sun on the sliders is cut. Add a gutter or drip edge, because the alley is public.
   - The alley projection needs LGU approval (already in the brief; the terrace is not needed for access).

## Priority 3
9. **Carport and gate.**
   - The gate (v001) is typed "double", which means swing leaves 2.45 m long. Outward, these sweep into the road (the front strip is only 0.4-1.1 m). The brief requires sliding. Use a sliding or folding grille.
   - Clear depth is 2.85 m (west) to 3.5 m (east). A 4.4 m car must park parallel to the road. In and out must be tested with the real car and road width. If a car cannot turn in, moving the y=4 wall back about 1 m is the only fix, and that costs Unit A.
   - The car's north side has only 0.37 m to the wall, so the driver and passenger doors on that side cannot open. Use the south side.
   - Unit A's only door is in the alley at the back (y 7.05-7.85), 7 m from the road. Light the alley route (the terrace above shades it). The door must not swing out into the alley (check `side`).
10. **Stair void front and roof.**
    - No railing or wall is drawn at the 2F front of the stair void (x 7.15-8.3, y 0.05), and no roof is drawn over the stair. Add a 1.1 m railing and a polycarbonate roof.
    - The roof is not modelled at all. It needs hip or gable, tie-downs for typhoons, eaves at least 0.6 m on the west and south, and relief for items 6 and 8.
11. **Walls on the lot line.**
    - Perimeter walls are centred on the lot line (x=0, x=8.3, y=8; the 2F front at y=0.05). Half the thickness, 0.075 m (and 0.025 m at the 2F front), lies over the alley, neighbour or road.
    - Shift the wall centres inward by 0.075 m, or confirm with the survey. The GF railing end at (8.3, -0.05) also crosses the lot line by 0.05 m.
12. **Structure notes.**
    - The B/C wall (y 4.445) is 0.445 m north of the GF wall (y 4.0) and needs a beam over A's living room. The 2F front (y 0.05) overhangs the slanted GF wall by 0.2-1.05 m and needs a cantilever beam.
    - The C bedroom wall (x 3.5) and the A partitions (x 4.95, 6.4) also need beams or load-bearing walls under them.
    - The soft storey from the open carport front still applies.
13. **B living has no obvious sofa zone.** The dining table, kitchen and passage take the usable area, and only the west alcove (x 0.075-3.5, y 3.15-4.37, about 4.2 sqm) is a lounge. This is acceptable if the alcove is turned into the lounge with the new slider (item 8).

## Good points to keep
- B bedroom: two exposures, a clear route from the bedroom door to the terrace slider, and enough room for the bed and closet.
- A and C CRs are stacked and identical.
- The stair shell is compact. The 2F landing sits at the corner, with no corridor.
- The overhanging 2F front shelters the gate and walk-in door.
- Terraces over the alley give each 2F unit drying space without using the lot.

## Assumptions
- Door `pos` is the centre along the wall from point `a`. `side` and `hinge` swing reading is unverified, so all swing remarks are marked check.
- Roof, 2F floor thickness and beams are not in the project, so height and structural remarks are preliminary.
- The lot is the 8.3 x 8.0 m rectangle from the brief (decision of 2026-12-06), with the road on the south and the alley on the west.
- The 10% glazing rule of thumb is used for habitable rooms. All rooms pass it except the A bedroom (carport window only) and, borderline, A living if its door is not glazed. The exact NBC Rule VIII section needs confirming.

## Open questions
1. Is A's bedroom/kitchen swap (item 2) acceptable to the owner?
2. Is a 0.22 m stair tread acceptable (item 1), or should the B/C wall move instead?
3. Does the owner want C cheaper than B, or the band converted into bedroom (item 6)?
4. Should the walls move in 0.075 m or does the survey fix the line (item 11)?

## Hand-offs to other agents
- `structural-engineer`: the beams in item 12, the C west-wall pier (item 4), the terrace cantilever, the stair void and soft storey.
- `mep-engineer`: exhaust ducts (item 3), the stack grouping and the B CR chase (item 7).
- `fire-safety`: A bedroom window onto the carport (item 2), landing and door swing (item 1), the single stair exit.
- `code-compliance`: stair tread/riser limits, Rule VIII glazing and ventilation sections, lot-line walls and the terrace projection.
- `roi-analyst`: B vs C rent differential.
