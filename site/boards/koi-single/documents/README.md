# Twin Koi · single-sided

Twin Koi K3 is a prize edition based on the [standard SINGLE R5 disk](../media-single-r5/README.md). One koi on each face. One 4 MiB bank and five parts on Face A. Black silkscreen koi on the closed reverse face. The PCB is fabricated on two copper layers. The gold fish use electrically isolated copper islands exposed through white solder mask. The lengthwise RODDY wordmark is gold on Face A and black on the closed reverse. The off-white shell comes in flat and recessed versions. Both have one flush 1 mm front insert over RODDY and a closed back. The flat shell prints face-down. The recessed version uses a rear wrap label with a short return over the spine.

## Fabrication

Use the edition-specific Gerber ZIP and FABRICATION.txt together. Use BOM.csv and placement.csv for assembly. KiCad source, front and back renders, and Gerber-level measurements are included. The audit compares both copper layers, mask openings, paste, drills, outline, pad positions and routes to the R5 baseline.

## First assembled disk

With power disconnected, check for a supply short and trial-fit the disk in the shell and spring reader. Check clearance at the larger passives and verify that the four locating posts fit. Seat the disk with power off. Enable the switched 3.3 V supply and SPI, read JEDEC ID C2 20 16, then write a scratch pattern on Face A and read it back after power cycling. Isolate power and signals before each ejection. Repeat insertions, inspect the contact lane for wear and verify retention before distributing the edition.

## Lower-window revision

The PCB art and shell windows share a new position. Pair the fabrication ZIP with the current flat or recessed shell and the revised 1 mm lens DXF. The clear insert measures 13.04 × 34.20 mm. The single-sided shell has a 6 mm label return on the front and a closed back.
