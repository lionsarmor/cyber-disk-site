# Cyber Disk single-sided R5

Side A holds one 4 MiB SPI flash bank. The R1 reader’s seven springs touch the exposed lands on the component face. The reverse face has a closed contact lane. Use the single-disk shell and present side A to the reader.

## Fabrication and assembly

The released order ZIP contains nine Gerber layers, the job file and separate plated and nonplated drills. Specify two copper layers, 1.6 mm FR-4, 1 oz copper and ENIG. The outline measures 87 × 91 mm and the four structural holes are 6.4 mm. The green board view is the released layout. The white-and-gold finish study is available in the workbench viewer only.

BOM.csv lists all five electronic parts. Populate three 10 kΩ 1206 pull-ups, one 100 nF 1206 bypass capacitor and one Macronix MX25L3233FM2I-08G-TR. U1 uses the 5.3 mm wide package with 1.27 mm lead pitch. Align pin 1 to the board mark. Leave the contact lands free of solder. J1 is part of the PCB. The seventh land is reserved.

KiCad 10.0.8 ERC and zone-refilled DRC pass with zero opens and zero schematic mismatches. The independent audit covers all 22 connected pins, the reserved land, all seven reader positions, the pull-ups and bypass capacitor, and the R4 outline, mounting holes and flash pad geometry. The fabrication ZIP checksum is recorded in checks/release.json.

## First article

1. Assemble one disk and check continuity from the reader terminal through the springs with power off. Check supply-to-ground isolation and inspect U1 under magnification.
2. Trial-fit the single shell. Check its component pockets against the larger 1206 parts and its locating posts against the 6.4 mm holes. Trim the reader terminal pins and solder joints to a maximum of 0.5 mm above the reader board. Check that all seven springs compress and the disk slides freely.
3. Seat side A with power off. Enable the switched 3.3 V supply and SPI. Read JEDEC ID C2 20 16. Write and verify a scratch sector, then power-cycle and verify it again. Isolate power and signals before ejecting.
4. Repeat insertions and inspect the gold for scoring. Qualify the shell, contact wear and electrical retention before populating the rest of the batch.

[Spring reader](../contact-cartridge-r1/README.md) · [Internal controller](../drive-controller-r2/README.md) · [Reversible disk](../media-ab-r5/README.md)
