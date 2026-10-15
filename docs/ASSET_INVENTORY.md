# Asset inventory: `atelier-horloger-watch.glb`

Everything below was read from the supplied file (`npm run inspect:glb` reproduces it; raw output is in
`docs/inspector-output.txt`). Nothing was replaced, merged, re-pivoted or re-textured: the GLB in
`public/models/` is byte-identical to the one supplied.

## File

| | |
|---|---|
| Size | 4.45 MB (4.67 MB as supplied in the zip) |
| Generator | `THREE.GLTFExporter`, glTF 2.0, no extensions, no Draco/KTX2 |
| Nodes / meshes | 634 nodes, 248 unique meshes, 572 mesh nodes |
| Triangles | 47,244 |
| Materials | 17, none named; PBR metal/roughness, one alpha-blended (crystal) |
| Textures | 5 embedded PNG: dial (1024), caseback (1024), plus three small ones (256-512) |
| Animations / skins / cameras | none |
| Units | not declared. Overall bounds are about 46 x 58 x 60 (including the bracelet), so millimetres is *probably* the unit, but that is an assumption. |
| Up axis | +Y. The dial faces +Y, the caseback faces -Y, the crown points +X, 12 o'clock is toward -Z |

## Hierarchy

`AuxScene` > **`Atelier_Horloger_Watch`** (root, identity transform) > 24 named component groups.
**All 24 group nodes have an identity transform**, and child meshes carry their own matrices in model space.
Consequence: translating a group moves that component cleanly and never has to fight a pivot. No mesh has a
mirrored (negative-determinant) matrix, so instancing is safe.

## Components (24 groups)

| Group | Meshes | Tris | Size (x / y / z) | Used as |
|---|---:|---:|---|---|
| crystal | 2 | 832 | 34.0 / 1.2 / 34.0 | Chapter 01 |
| crystal_gasket | 1 | 1,920 | 33.3 / 0.4 / 33.3 | Chapter 02 |
| bezel | 122 | 5,536 | 40.9 / 1.6 / 40.9 | Chapter 03 (120 identical edge ridges in an `Instances` node) |
| hands | 8 | 648 | | Chapter 04 (`hour_hand`, `minute_hand`, `second_hand` staggered) |
| indices | 22 | 792 | | Chapter 05 (11 positions x 2 meshes) |
| date_frame | 4 | 48 | 4.9 / 0.3 / 4.0 | Chapter 06 |
| dial | 3 | 2,528 | 34.0 / 0.6 / 34.0 | Chapter 07 (printed texture) |
| stem, crown | 1, 31 | 64, 640 | | Chapter 08 (crown has 28 grip elements) |
| back | 133 | 5,248 | 35.4 / 1.8 / 35.4 | Chapter 09 (120 edge elements; engraved texture) |
| case_gasket | 1 | 2,304 | 34.7 / 0.9 / 34.7 | Chapter 10 |
| rotor | 2 | 504 | | Chapter 11 |
| balance_wheel | 4 | 1,548 | | Chapter 12 |
| gear_1 ... gear_4 | 1 each | 388 / 324 / 356 / 260 | 10.4 / 7.2 / 8.8 / 5.2 across | Chapter 13 |
| jewels | 10 | 3,680 | | Chapter 14 |
| main_plate | 7 | 352 | 28.0 / 0.2 / 28.0 | Chapter 15 |
| movement_body | 2 | 1,792 | 29.1 / 3.7 / 29.1 | Chapter 16 |
| case | 20 | 7,640 | 52.4 lug-to-lug, 7.9 thick | Chapter 17 (never moves) |
| bracelet_a, bracelet_b | 90 each | 4,680 each | 15 link groups x 6 meshes each | Not a chapter: fades out in the anatomy stage |
| clasp | 15 | 480 | | Not a chapter: fades with the bracelet |

## What the model does NOT contain

These are absent as separate geometry, so the site does not present them as parts you can see:

- mainspring / barrel
- escapement (pallet fork, escape wheel)
- keyless works (winding and setting train behind the stem)
- bridges (the movement is a body, a main plate and loose parts)

The four gears are named only `gear_1` to `gear_4`, so the copy says nothing about their function, tooth count or ratios.
The balance wheel group has 4 meshes; whether one is a hairspring is not stated.

## What the textures say (used verbatim, never extended)

- **Dial:** Atelier Horloger / Automatic / Swiss Made / Self-winding; date window at 3 o'clock showing "13".
- **Caseback:** Stainless steel / Swiss made / Automatic / Atelier Horloger / Ref. 0001 / No. 000 000 (reads as a placeholder).

## Explode layout (horizontal)

The stack axis of the model is Y. In the anatomy pose that axis is laid onto the **horizontal** screen axis:

```
 screen left                                                              screen right
 crystal  gasket  bezel  hands  markers  date  dial | CASE | movement  plate  jewels  gears  balance  rotor  gasket  caseback
   +105    +90     +75    +60     +45    +30   +15  |  0   |   -15      -30     -45    -60     -75    -90    -105    -120
```

(slot positions along model Y, spacing 15). The crown and stem lift out along their own axis (+X, screen up).

Parts leave **outermost first** on each side (crystal before bezel; caseback before the movement), so no part ever passes
through one that is still assembled. The case is the datum and never moves. The three-quarter pose (about 24 degrees of
yaw) is what makes the flat discs read as ellipses instead of edge-on lines.

The bracelet is modelled as a *worn loop* hanging about 50 units below the case, which would run straight through the
horizontal row. It is faded out as the watch settles into the anatomy stage and faded back in on reassembly.

## Recommendations if you rebuild the model

- Name the gears and give the balance wheel's hairspring its own node if you want to describe them.
- If you want a keyless works / barrel / escapement chapter, those parts have to exist as geometry first.
- Declare units on export (glTF has none) so dimensions can be stated as verified.
- Optional: the two 1024 px PNG textures are ~2.4 MB of the 4.5 MB file. Compressing textures would cut load time without touching geometry.
  Do **not** run any optimiser that merges meshes or flattens the node tree: that would destroy the component separation this site relies on.
