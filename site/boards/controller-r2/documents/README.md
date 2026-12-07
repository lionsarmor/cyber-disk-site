# Internal drive controller R2

The board mates to the R1 spring reader through J3. It contains the socketed Pico 2 H, switched media supply, SPI isolation, PC floppy interface, hardware seat/eject interlock and speaker amplifier. Use two-layer 1.6 mm FR-4, 1 oz copper, white solder mask on both faces, black silkscreen and lead-free HASL for the hand-assembled prototype. The outline is 136 × 65 mm.

## Hand assembly

U1, U2 and U4 are TI SN74LVC245ADWR wide SOIC-20 parts with 1.27 mm lead pitch. Match pin 1 to the package mark. R1, R2, R5, R9 and R13 are 10 kΩ. R11, R12, R15 and R16 are 2.2 kΩ. C2, C3, C5, C7, C12, C15 and C16 are 100 nF, 50 V, X7R. All sixteen of these passives use top-side 1206 extended hand-solder lands. Fit the small SMD parts first, then the through-hole parts and module sockets. BOM.csv lists every populated reference and the two Pico sockets. Use the placement coordinates in placement.csv for inspection.

The cable connectors, socketed Pico, switches on the harness, and power-stage parts retain the R1 interfaces. R6 dissipates about 0.14 W nominally and R8 takes a discharge pulse. Their original through-hole selections are retained. C6 and its 1 Ω series ESR network also retain their specified parts. Keep the original rear connector positions and polarization.

## Cost comparison

For a five-controller build, fifteen bus transceivers reach the ten-piece price break. Mouser listed the DIP at $1.40 and wide SOIC at $0.629. Thirty-five 100 nF capacitors reach the ten-piece break for both packages. Using $0.199 for the leaded part and $0.096 for 1206 gives $3.03 less per controller for those ten positions. This is a component estimate. Resistor price changes, freight, tariffs, taxes, assembly and the bare board are excluded. The unchanged outline gives no assumed bare-board saving.

[TI wide SOIC pricing](https://www.mouser.com/en/ProductDetail/Texas-Instruments/SN74LVC245ADWR?qs=WzgTT80quPGdOFCXqni3uA%3D%3D) · [TI DIP pricing](https://www.mouser.com/c/?q=595-SN74LVC245AN) · [Leaded capacitor](https://www.mouser.com/c/?q=80-C315C104M5U) · [1206 capacitor](https://www.mouser.com/c/?q=80-C1206C104K5R)

## First article

1. Inspect all joints and connector orientations. Verify pin 1 and the ground connections at J2, J3 and the reader before installing a disk. Hand-assemble one controller and reader.
2. Power the controller from a current-limited bench supply. Check input protection, Pico supply, and media switch and isolation with the slot empty. Flash the experimental cyber_core.uf2 to the drive Pico.
3. Confirm media rail and signal isolation with either seat/eject switch open, both closed while firmware is unarmed, and during brownout and eject. Scope the supply and SPI during withdrawal. Measure that power and signals shut off before the contacts begin sliding.
4. With power off, check the clipped reader terminal and fit the corrected disk shell. Seat the first R5 disk, read C2 20 16 and verify different scratch-sector patterns on both sides. Check repeat insertion, gold wear and retention before populating the remaining disks.
5. Test real-host 34-pin reads and the audio path. The current host floppy firmware supports reads. Host write capture and formatting are separate firmware work. Drive R5 assembled mechanical scenes use the earlier controller model; check the new populated board in the enclosure.

[Drive assembly](../../docs/DRIVE-ASSEMBLY-R5.md) · [Firmware status](../../firmware/README.md) · [Archived R1](../archive/README.md)
