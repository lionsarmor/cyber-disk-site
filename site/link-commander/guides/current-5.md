# Firmware contract - hardware only release

No flashable firmware exists in this new project. A power-on board will not translate input or intentionally enable USB receiver power until software is written and tested.

Both versions use PIC32MX270F256B, with256KB flash and64KB RAM. The strict through-hole dual board uses two independent controllers to avoid a surface-mount hub or software USB PHY. Share the host/PS2 implementation across both channels and the QFN dongles. DIP and QFN physical pin numbers differ; use the shipped PIN-MAP.csv.

Requirements:

1. Disable JTAG and unwanted analog functions on selected pins. Configure RB7 and RB8 as open-drain, bidirectional PS2 DATA/CLOCK. Never drive PS2 high. Read line state while generating clocks; respect host inhibit and request-to-send.
2. Use the8MHz crystal and native USB peripheral/PHY. Configure the supported USB PLL input divider for4MHz PLL input, enable48MHz USB clock, and verify lock. Derive the CPU clock at a documented valid frequency, initially40MHz. Crystal startup and load tuning remain measurements.
3. Hold RB14 USB_EN LOW at reset; the10k pulldown provides a hardware OFF default. Drive HIGH only after clocks, host stack and diagnostics are ready. The SMT TPS2051BDBVR is active HIGH. The THT TPS2041P is active LOW and uses Q3/Q103 to invert MCU USB_EN; R8/R108 pull its /EN up to5V_FUSED. Keep this complete polarity arrangement; do not substitute power-switch variants casually.
4. RB4 reads USB_FAULT_N. Enable its internal pull-up before reading the open-drain fault output. This removes one external resistor; verify pull-up enable and fault response during tests. Disable receiver power after a persistent fault. Fault limit of the selected USB switch is not the X16's permitted port current.
5. Native USB host: support low/full-speed USB HID, descriptor/report parsing, report IDs, key release state and disconnect recovery. Start with a tested low-power receiver list. USB dongles are not universally interchangeable HID devices. No hub, Bluetooth radio or gamepad support is claimed.
6. Program a fixed keyboard or mouse role. Keyboard: scan translation, make/break, modifiers, extended keys, reset/selftest, ACK/resend, scan enable/disable, LED/typematic/scan-set commands used by X16. Mouse: signed motion, buttons, reset/ID, enable/disable, sample rate, resolution/scaling, stream/remote and read-data commands. Advertise scroll/extra buttons only after implementing negotiation.
7. Bare ICSP pads:1 MCLR,2 VDD sense,3 GND,4 PGED3,5 PGEC3,6 unused. Use a3.3V-compatible PIC32 programmer, programmer power OFF, prototype externally powered on a current-limited fixture. Never inject5V into ICSP VDD. Unpowered-board programming requires a separate isolated fixture, not a casual programmer power setting.
8. USB current admission: reject configurations exceeding the experimentally established remaining current budget after controller consumption. Never assume the PS2 port grants500mA because the downstream connector is USB-A.

Bring-up order: passive continuity/rail isolation; current-limited supply with no receiver;3.3V and VCAP checks; ICSP identification; crystal/PLL and native USB enumeration; PS2 electrical fixture and protocol; one real X16 channel; both channels together. Record X16 motherboard/ROM/SMC versions and USB VID/PID with every result.
