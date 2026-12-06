# Cyber Disk Prize Edition LE1

Archived wing-and-halo prototype. The active special editions are the single-sided and reversible Twin Koi K2 disks. Each face selects its own 4 MiB flash bank. Face A carries the gold wings and all ten components. Face B carries the gold halo. Black silkscreen continues the illustration across intact solder mask where the gold ends. Both faces have black RODDY marks. The artwork follows the prize concept and is trimmed where the electrical circuit or drive mechanism needs clearance.

## Order and assemble

Use the LE1 Gerber ZIP, two-layer 1.6 mm FR-4, 1 oz copper, white mask, black legend and ENIG. Send FABRICATION.txt with the order so the fabricator preserves the decorative copper islands. BOM.csv and placement.csv are specific copies of the verified standard A/B build list. The artwork adds no components or stencil apertures. The opaque R12 shell covers most of the decoration. It also needs the previously identified component-pocket and locating-post fit check with the R5 electronics.

## Evidence

The board comparison checks each pad, component, track, via, schematic net and reader spring position against standard R5. The CAM audit reads both order ZIPs and compares the actual plotted metal, mask, paste, board outline and both drill programs. The narrowest gap from decorative metal to functional copper exceeds 0.82 mm even when both copper layers are projected into one plane. Both sides leave at least 0.92 mm beyond the protected spring window. The mask covers the outer edge of each decorative island. Full measurements and archive checksums are in checks/release.json.

## First prize disk

1. Build one reader, controller and disk. Inspect the flash orientation and joints and check both banks for supply-to-ground shorts before applying power. Check the revised shell fit with power off and reader terminal tails trimmed to 0.5 mm maximum.
2. Seat face A with power off. Confirm the media supply and signal isolation work before insertion or withdrawal. Read JEDEC ID C2 20 16, write a scratch sector, read it back, and power down.
3. Repeat on face B with a different pattern. Flip back to A and check its original pattern after a power cycle. Repeat on B.
4. Run repeated insert/eject cycles in the intended shell and reader. Inspect the gold and contact lane for wear or snagging, check for intermittent reads, and verify both patterns afterwards. Qualify the first article before handing out prize disks.

[Standard reversible R5](../media-ab-r5/README.md) · [R1 spring reader](../contact-cartridge-r1/README.md) · [R2 internal controller](../drive-controller-r2/README.md)
