# Link Commander - new hardware prototypes

Open **VIEW_3D.html** to rotate both boards with conceptual PS/2 connections. STEP/GLB assemblies are in each version’s `3d/` folder.

Open **OPEN_ME.html** for the two KiCad board previews and project links.

Historical November sourcing audit: **sourcing/REVIEW.html**. All 27 PCB BOM lines (including optional sockets) have indexed Mouser stock evidence after two capacitor corrections. This is not a live cart check. A stocked right-angle PCB male PS/2 connector remains unresolved; the complete kit and fulfillment arrangement are not ready.

- `dongle/`: Rev I,20x40mm PCB, one keyboard or mouse per unit, SMT electronics and through-hole USB connector.23 fitted PCB parts, excluding plug/housing assembly.
- `through-hole-dual/`: Rev H,72x70mm PCB, both keyboard and mouse,50 fitted through-hole PCB parts, plus two optional DIP sockets. Two captive PS/2 male leads replace female sockets and separate cables.

No LEDs, mode switches, fitted programming headers, onboard radios or hubs. The two THT channels have independent +5V supplies and a common ground; never parallel the PS/2 port supplies. TPS2041P plus a small inverter is used on the THT carrier to provide a power-up-safe enable with Mouser-listed DIP parts. The SMT dongle uses the direct active-high TPS2051BDBVR.

## Status

[Read the hardware audit for both active versions](AUDIT.md).

Hardware engineering prototypes. DRC/physical connectivity/ERC and package-pin assertions are checked in `review/` within each version. No firmware is implemented. Physical/functional validation is outstanding. Port-powered operation requires a verified X16 source-current budget. The dongle's direct male plug requires a custom insert-retaining enclosure with short internal wires; mechanical fit and final overall dimensions remain unverified. This is not an order-approved manufacturing release.

Both projects use bundled footprints and local3D models, and open in KiCad10. Original Link Commander revisions were not edited. Source-of-truth connectivity is in each `circuit.json`; the schematic, PCB and BOM are audited against it. Run `python3 tools/verify.py` to check saved canonical/schematic/PCB nets and BOM part numbers after making exports.

Read `docs/ENGINEERING.md`, `docs/CONNECTIONS.md` and `docs/FIRMWARE-CONTRACT.md`. The Mouser-only candidate BOMs are not stock reservations: recheck current inventory, correct SKU, package dimensions and pricing before purchase. No orders were placed.

## FDM cases

Open `VIEW_ENCLOSURES.html` for the thin sliding snap-lid enclosures. Print-oriented STL, STEP, fit coupons and assembly notes are in `enclosures/`. Dongle case height is 16.4 mm; dual case height is 21.4 mm. The direct nose uses a user-approved nominal mini-DIN insert envelope for first-fit printing; the short-cable option is also included. The December order files have rounded corners, revised copper and updated front stops.
