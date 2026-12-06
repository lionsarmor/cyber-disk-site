# Cyber Disk A/B R5 hand-solder prototype

R5 fits the R4 disk outline and contact layout. Each face selects its own 4 MiB serial flash bank. Populate all ten electronic components on the top face. The exposed contact lands on the two faces are part of the bare PCB.

| Reference | Qty per disk | Manufacturer part | Mouser number | Assembly |
|---|---:|---|---|---|
| U1, U2 | 2 | Macronix MX25L3233FM2I-08G-TR | 95-25L3233FM2I08TR | 5.3 mm body, 1.27 mm lead pitch. Align pin 1 with the board mark. |
| R1–R6 | 6 | YAGEO RC1206FR-0710KL | 603-RC1206FR-0710KL | 10 kΩ, 1%, 1206. Pull up CS, WP and HOLD on each bank. |
| C1, C2 | 2 | KEMET C1206C104K5RACTU | 80-C1206C104K5R | 100 nF, 50 V, X7R, 1206. Supply bypass for each flash. |

Fabricate with the supplied Gerbers and both drill files. Use two copper layers, 1.6 mm FR-4, 1 oz copper and ENIG on the exposed copper. The 87 × 91 mm outline is defined by the centreline of Edge.Cuts. Hand-solder lands extend beyond the 1206 bodies. R5 reroutes nearby signals to clear the larger pads.

Open cyber-disk-ab-r5.kicad_pro in KiCad 10 with its standard footprint and 3D libraries. Project-specific libraries are included. KiCad 10.0.8 ERC and zone-refilled DRC with schematic parity passed on December 6, 2026. Independent checks compared the outline, four 6.4 mm holes, all 14 contact lands and both flash footprints against R4 and checked the schematic-to-pad mapping of both banks. The review applies to this revision.

## Prototype fabrication release

The December 6 R5 release is approved for the five-board bare prototype order. The fabrication ZIP hash is in checks/release.json. Both contact faces were checked against the assembled reader spring coordinates. Copper, masks, paste, silkscreen, outline and plated/nonplated drills match fresh KiCad plots.

Revise the Basic A/B R12 plastic before printing a populated-disk shell. The old pockets were drawn for 0805 components, and the locating posts and support shoulders need to match the four 6.4 mm holes in this PCB. Keep reader terminal leads and solder at or below 0.5 mm above the reader. Check with power off before inserting a populated board.

## First disk and reader

Build one disk and one [R1 spring reader](../contact-cartridge-r1/README.md) first. Fit seven Harwin S7131-45R springs on top and a Phoenix Contact 1725708 screw terminal underneath. Terminal pins 1 through 7 are GND, switched media supply, CS#, SCK, MOSI, MISO and reserved. Leave pin 7 undriven. The reader is passive. Use the [R2 internal drive controller](../drive-controller-r2/README.md), the R1 controller with isolated J3, or an isolated 3.3 V SPI bench fixture.

1. With power disconnected, check terminal-to-spring continuity and adjacent-pin isolation. Check the disk supply against ground and verify isolation between its two banks. Inspect the solder joints and orientation of both flash chips.
2. Fit the disk to the Basic A/B R12 shell. Check both faces seat flat, the shell clears the components, and all springs meet their intended pads. Target a 1.20 mm seated spring height within Harwin's 1.00–1.40 mm range. Check sliding contact with power off.
3. Seat side A with power off, then enable supply and SPI. Read JEDEC ID C2 20 16 and write and verify a distinctive pattern in a scratch sector. Disconnect power and isolate signals before removal or reversal.
4. Repeat for B with a different scratch pattern. Power down, flip back and verify A still contains its original pattern. Repeat insertions on both sides and inspect for intermittent reads, snagging and plating wear before populating the remaining disks.

The spring is specified for top-down compression. Sliding wear, completed-shell fit and first-article electrical operation require bench measurements. [Harwin spring specification](https://www.harwin.com/products/S7131-45R)
