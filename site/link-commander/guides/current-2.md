# Link Commander I - dongle

Engineering prototype; software is not implemented. Open `kicad/link-commander.kicad_pro` in KiCad10.

One USB host per board. Build two marked dongles for keyboard and mouse. The same board uses role-specific firmware; no mode switch. PCB is20x40mm before connector enclosure allowance. USB-A socket is through-hole for strength; electronics are SMT. The PS/2 male insert is a wired, enclosure-captured assembly, not a verified PCB-mount plug.

There are24 footprint positions per channel,22 fitted PCB parts including the USB-A socket, plus wire terminations and bare ICSP pads. Optional DIP sockets and external cable/plug assemblies add to that count. These are reduced-function designs, not a proof of a global minimum part count.

Read `../docs/ENGINEERING.md`, `../docs/CONNECTIONS.md` and `../docs/FIRMWARE-CONTRACT.md` before building. The BOM is Mouser-only by manufacturer part number; recheck current stock and exact SKU before ordering. No purchase was made.
