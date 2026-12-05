# Rev G — PS/2 Breadboard Breakout

A **20 × 30 mm passive PCB** that carries one six-pin PS/2 socket. Two four-pin male headers mount underneath on a **2.54 mm pitch, 7.62 mm row spacing**, to straddle a standard solderless breadboard center gap. Check your actual breadboard and connector samples before ordering a batch.

![Actual CAD preview](PREVIEW.png)

- [KiCad project](kicad/ps2-breakout.kicad_pro) and [schematic](kicad/ps2-breakout.kicad_sch)
- [PCBWay PCB upload ZIP](PCBWAY_UPLOAD.zip): bare-PCB manufacturing files only
- [BOM](BOM.csv), [full-size assembly drawing](ASSEMBLY_1_TO_1.pdf), [DRC report](review/pcb-drc.txt)

## Assemble one for keyboard first

1. Order the bare board: 2 layers, 20 × 30 mm, 1.6 mm FR-4, 1 oz copper. The shell anchor is a **plated 2.2 × 0.7 mm slot**, not an unplated cutout. The six connector signal holes and eight header holes are 1 mm finished plated holes.
2. Use **Same Sky MD-60S manufactured after 2022-03-03**. Older stock has a different hole pattern. Compare the socket to the actual-size drawing before soldering. Print at100% and measure the20×30mm outline to check scale.
3. Install J2/J3 male headers on the **underside**, long mating pins pointing down. Use the unpowered breadboard as an alignment jig for the two rows; tack one joint in each, check square, then solder remaining joints on top. Avoid prolonged heat into the breadboard plastic.
4. Install J1 PS/2 receptacle on top, with its opening facing the short edge. Solder its six contacts and the shell anchor on the underside. Trim connector solder tails to clear the breadboard surface; insulate sharp exposed ends. The socket is outside the header area but its leads must not press into or short against the breadboard.
5. Check every connection in the table using a multimeter. The four left/right positions share independent breadboard rows; do not put both header strips into the same connected five-hole bank. Power off before inserting a PS/2 cable.

## Top view: socket opening away from you

| Left header J2 | Right header J3 | Distance from first row |
| --- | --- | --- |
| 1 — DATA (PS/2 pin 1) | 1 — VCC (PS/2 pin 4) | 0 mm |
| 2 — CLK (PS/2 pin 5) | 2 — GND (PS/2 pin 3) | 2.54 mm |
| 3 — NC2 (PS/2 pin 2) | 3 — NC6 (PS/2 pin 6) | 5.08 mm |
| 4 — SH / GND (shell) | 4 — GND | 7.62 mm |

NC2/NC6 are exposed for inspection but remain **unconnected in Link Commander**. SH and all GND terminals are connected together on the board. VCC passes through unchanged; there is **no regulator, level conversion, protection or USB conversion** on this breakout. For Link Commander, connect VCC only to its respective KBD_5V or MOUSE_5V pull-up reference, never directly to an RP2040 GPIO or external board5V rail.

Use one breakout per PS/2 port and a straight-through six-pin male-to-male cable. The connector refs J2/J3 on this small PCB are not the carrier's USB connector refs.

CAD connectivity and clearance checks are supplied. No physical sample has been made or fitted yet. This is an addition to the home-build instructions; the full USB-to-PS/2 adapter still requires firmware and bench tests.

Sources: [MD-60S drawing](https://www.sameskydevices.com/product/resource/md-s.pdf), [Samtec header](https://www.samtec.com/products/tsw-104-07-t-s).
