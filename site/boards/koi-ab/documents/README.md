# Twin Koi · reversible A/B

Twin Koi K3 is a prize edition based on the [standard AB R5 disk](../media-ab-r5/README.md). One koi on each face. Two independent 4 MiB banks. Gold koi on both reader faces and all ten parts on Face A. The PCB is fabricated on two copper layers. The gold fish use electrically isolated copper islands exposed through white solder mask. RODDY runs bottom to top in exposed ENIG along the left edge of each face. The visible wordmark measures 46.74 × 10.84 mm. The small black captions identify Face A and Face B. The plain Basic shell frames the front RODDY mark and the full rear koi through two clear windows. The flat version prints face-down. The alternative recessed shell has a 0.22 mm deep label pocket on each face. Print it label-side up with interior supports. Use the supplied 1:1 SVG to cut the straight-edged wrap label. Its dashed lines mark the folds.

## Fabrication

Use the edition-specific Gerber ZIP and FABRICATION.txt together. Use BOM.csv and placement.csv for assembly. KiCad source, front and back renders, and Gerber-level measurements are included. The audit compares both copper layers, mask openings, paste, drills, outline, pad positions and routes to the R5 baseline.

## First assembled disk

With power disconnected, check for a supply short and trial-fit the disk in the shell and spring reader. Check clearance at the larger passives and verify that the four locating posts fit. Seat the disk with power off. Enable the switched 3.3 V supply and SPI, read JEDEC ID C2 20 16, then write different scratch patterns to the two faces and verify each again after flipping and power cycling. Isolate power and signals before each ejection. Repeat insertions, inspect the contact lane for wear and verify retention before distributing the edition.

## Lower-window revision

The PCB art and shell windows share a new position. Pair the fabrication ZIP with the current flat or recessed shell and the revised 1 mm lens DXF. The clear insert measures 13.04 × 34.20 mm. The 40.5 mm wrap-label pocket ends 3.81 mm before the nominal outside window surround. Both label faces have straight edges.
