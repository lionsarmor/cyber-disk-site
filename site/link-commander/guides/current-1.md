# Link Commander H - through-hole dual

Engineering prototype; software is not implemented. Open `kicad/link-commander.kicad_pro` in KiCad10.

One board, two independent USB host controllers, one keyboard and one mouse. All fitted PCB parts are through-hole; optional DIP sockets are separate BOM lines. No SMD modules. Two captive PS/2 male leads replace the old female sockets. +5V rails remain separate; only grounds are common.

There are26 footprint positions per channel,24 fitted PCB parts including the USB-A socket, plus wire terminations and bare ICSP pads. Optional DIP sockets and external cable/plug assemblies add to that count. These are reduced-function designs, not a proof of a global minimum part count.

Read `../docs/ENGINEERING.md`, `../docs/CONNECTIONS.md` and `../docs/FIRMWARE-CONTRACT.md` before building. The BOM is Mouser-only by manufacturer part number; recheck current stock and exact SKU before ordering. No purchase was made.
