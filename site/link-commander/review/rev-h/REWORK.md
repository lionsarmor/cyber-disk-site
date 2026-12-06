# Rev H rework and probe guide

Work on the bare assembly with both PS/2 leads, both receivers and the programmer disconnected. The seven SJ positions arrive closed. Each has two 1.2 mm solder lands spaced 1.8 mm center to center, joined by a 0.20 mm copper neck exposed through the underside mask. The SJ identifier is printed beside the link.

Cut only the neck between the two round lands. Inspect under magnification and check across the two lands with a meter. A remaining low-resistance path can also run through populated components. Verify the wire destination against the pin map before applying power. Tin the isolated land, solder the insulated bodge wire and secure it to relieve strain. To restore the original circuit, remove the bodge wire and bridge the gap with solder or a short tinned wire, then check continuity. Keep all seven links closed for normal operation.

Pad 1 and pad 2 coordinates below are in millimeters from the left and USB edges viewed from the component side. With the USB edge still at the top, mirror X as 72 − X when looking at the underside.

| Mark | Signal | Pad 1 (X, Y) | Pad 2 (X, Y) | Isolated terminal after cutting |
|---|---|---|---|---|
| SJ1 | K_PS2_DATA | 21.60, 63.50 | 23.40, 63.50 | Pad 1 to J2.1 |
| SJ2 | K_PS2_CLK | 31.35, 65.75 | 33.15, 65.75 | Pad 1 to J2.4 |
| SJ4 | K_CLK_3V3 | 22.99, 57.31 | 24.26, 58.58 | Pad 1 to U1.17 |
| SJ6 | K_USB_FAULT_N | 29.53, 27.41 | 28.26, 28.68 | Pad 2 to U1.11 |
| SJ101 | M_PS2_DATA | 57.60, 63.50 | 59.40, 63.50 | Pad 1 to J102.1 |
| SJ102 | M_PS2_CLK | 67.35, 65.75 | 69.15, 65.75 | Pad 1 to J102.4 |
| SJ104 | M_CLK_3V3 | 58.99, 57.31 | 60.26, 58.58 | Pad 1 to U101.17 |

Four links isolate the keyboard and mouse cable DATA and CLOCK conductors individually. SJ4 and SJ104 isolate the two MCU-side clock pins. SJ6 isolates the keyboard controller's USB-fault input. The mouse fault input can be probed at U103 pin 5. Leave default-off enable biasing intact. Keep power, ground, VCAP, crystal and USB differential traces intact during signal rerouting.

The 14 round 1.5 mm TP lands have individual silk identifiers. TP8 and TP108 are on the component side. The other 12 are underneath. TP15 and TP115 are ground references in their respective channels. TEST-ACCESS.csv lists a contact for all 46 named nets, including the separated sides of each link. USB D+/D− and oscillator nodes use existing component contacts to avoid branches. Probe the oscillator only when the measurement justifies the probe loading.
