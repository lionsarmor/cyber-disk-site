Current board updates and prototype order checks are in [the December engineering review](../AUDIT.md). The following notes document the original design.

# Link Commander engineering review -2026-11-04

Scope: Mouser-sourced electronics, receiver-based wireless USB keyboard/mouse to Commander X16 PS2. H is a literal through-hole dual-controller carrier; I is a compact one-device SMT dongle PCB. Original D/E/F/G project files were not changed.

These are engineering prototypes, not finished validated products. CAD checks establish only the properties described in the reports. Firmware, actual receiver compatibility, X16 source-current availability, USB waveforms, power sequencing and connector enclosure fit are untested.

## Why these parts remain

- PIC32MX270 provides a native low/full-speed USB host and internal flash/RAM. No external flash, USB-host chip, radio module or hub is needed. Different package pin maps were checked against Microchip's datasheet.
- The8MHz crystal and two load capacitors provide a frequency reference for USB hosting. The internal RC clock is not assumed adequate for this host design.
- MCP1700 generates3.3V. Both regulator capacitors and three local MCU supply bypass capacitors remain. Important: TO92 is1GND2VIN3VOUT; SOT23 is1GND2VOUT3VIN.
- VCAP is an internal core-regulator output and gets its own10uF low-ESR capacitor. It must never be tied to3.3V. THT uses10uF25V tantalum,2.5ohm ESR; SMT uses1206 low-ESR MLCC. Check effective capacitance under bias/temp/tolerance before final procurement.
- Two low-threshold MOSFETs provide bidirectional3.3V/5V translation and reduce unpowered-MCU backfeed risk. THT TN0702 is1S2G3D. SMT BSS138 is1G2S3D. Low-side pullups are10k; host-side pullups are supplied by the X16 and must be verified on the target board.
- USB power switch and its bulk/bypass capacitors handle receiver power enable, rise time and faults. The SMT version uses active-high TPS2051B with a10k pulldown. The THT version uses the Mouser-listed TPS2041P plus TN0702 inverter and10k drain pullup. Both take active-high MCU USB_EN and keep USB disabled while the MCU starts. No extra indicator LEDs, mode switches or fitted programming headers remain.
- One250mA fast fuse protects each incoming port-powered channel. A fuse is not an instantaneous current limiter. The USB switch's approximately1A fault limit is not a safe assumed X16 port allowance.

## Port power is still an acceptance gate

The X16 public pinout identifies pin4 as+5V but does not publish a per-port current budget there. Do not assume a generic PS2 or USB current figure. Obtain the exact board revision's protection/source specification or qualify it on a controlled fixture before powering this circuit from the real computer.

Budget: `I_port >= I_controller + I_receiver + I_other`, including startup and fault behavior. At40MHz the MCU's typical core consumption is of the order of tens of milliamps; this is not a measured adapter current. Begin with low-power wireless receivers, not RGB keyboards or charging peripherals. Measure startup current and USB VBUS droop with the150uF output capacitor and the chosen switch. If the host source cannot meet the budget, port-powered operation is not an accepted configuration.

The dual board intentionally does not combine the keyboard and mouse+5V rails. A channel cannot borrow current from the other port. Only grounds are common. A powered-off channel must not be back-powered through programming equipment or peripheral signals.

## Physical and production gates

- Verify exact purchased package geometry, lead diameters, socket height, USB shell holes and capacitor body dimensions against footprints.
- Male PS2 plug assemblies are solder-cup/cable terminations, not through-hole PCB components. H contains no surface-mount electronics; this distinction is explicit.
- I's direct plug uses a custom insert-retaining housing plus short internal wires. PCB size excludes this housing/plug allowance. Adjacent X16 ports must accept two dongles without collision or excess leverage.
- Copper routing is an engineering layout, not USB impedance-controlled qualification. Review the exported USB route metrics and ground return path; measure signal quality on first articles.
- No added external connector ESD array or reverse-polarity circuit is fitted in this minimal prototype. Product qualification may justify additional protection and a higher part count.
- Do not fabricate a customer batch or market universal receiver/USB power compatibility from these files. Validate a small controlled prototype first.

## Source documents

- Microchip PIC32MX1XX/2XX datasheet DS60001168L: https://ww1.microchip.com/downloads/aemDocuments/documents/MCU32/ProductDocuments/DataSheets/PIC32MX1XX2XX283644-PIN_Datasheet_DS60001168L.pdf
- Microchip MCP1700 datasheet20001826F: https://www.microchip.com/content/dam/mchp/documents/APID/ProductDocuments/DataSheets/MCP1700-Data-Sheet-20001826F.pdf
- Microchip TN0702 datasheet20005941A: https://www.mouser.com/datasheet/2/268/TN0702_N_Channel_Enhancement_Mode_Vertical_DMOS_FE-3445342.pdf
- TI TPS2041/TPS2051 DIP datasheet: https://www.ti.com/lit/ds/symlink/tps2041.pdf
- TI TPS20xxB current datasheet, Table5-1 SOT23 pinout: https://www.ti.com/lit/ds/symlink/tps2051b.pdf
- X16 hardware pinout: https://github.com/X16Community/x16-docs/blob/master/X16%20Reference%20-%2014%20-%20Hardware.md
- X16 SMC firmware: https://github.com/X16Community/x16-smc

Mouser product links and manufacturer part numbers are in each version's BOM. Search/crawl inventory is a dated observation, not a quote or reservation. Stock, tariffs and pricing must be checked again at order time. No components or boards were ordered.
