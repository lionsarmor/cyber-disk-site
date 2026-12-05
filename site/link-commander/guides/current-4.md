# PS/2 connection and cost reduction

Recommended dual-unit architecture: two short captive leads soldered directly into J2 (keyboard) and J102 (mouse), each ending in a six-pin mini-DIN male plug. This eliminates two MD-60S PCB sockets and two detachable cable-to-board mating connections. It also removes the connector-date-code footprint issue in the original design.

The dongle uses a male plug insert captured by a custom enclosure and short internal wires to J2. The current PCB is not evidence that a bare plug can mechanically attach to its edge. Plug insert retention, insulation, housing dimensions, connector axis height and simultaneous fit at the X16's adjacent ports remain mechanical validation work. Do not advertise a final overall dongle dimension yet.

| PCB wire pad | Signal | Mini-DIN male contact |
|---|---|---|
|1|DATA|1|
|2|GND|3|
|3|+5V from X16|4|
|4|CLOCK|5|

Mini-DIN pins2 and6 are unused. Do not connect by wire color alone: use continuity testing from the actual plug contacts. The solder-side view is mirrored relative to the mating face. Check DATA and CLOCK independently before applying power. Keep the two +5V conductors separate throughout the dual board; joining them is not permitted.

Mouser sourcing update (November 4, 2026):

- Direct-solder requirement: a six-pin mini-DIN male with right-angle PCB tails and mechanical anchors is still unresolved. The right-angle PCB receptacles found are female. No qualifying stocked male PCB part was found; do not substitute full-size DIN.
- Kycon KMDLAX-6P, Mouser 806-KMDLAX-6P: candidate straight cable solder plug. Indexed US listing reports 427 in stock, minimum one, $6.44 each. Older regional pages disagree. Check live availability and X16 mating/latch clearance before approving it. This does not satisfy the right-angle PCB plug requirement.
- Same Sky MD-60, Mouser 490-MD-60: reject for small kits; indexed listing says non-stocked and minimum 3,000. It was the earlier concept's provisional insert, not a validated mechanical design.
- Kobiconn 171-2606 has no verified current stock. Do not use historical catalog pricing to approve it.
- Cable and strain relief remain unselected kit items. Do not include a full industrial cable spool in a one-unit kit or describe cable cutting as a verified Mouser service.

See ../sourcing/REVIEW.html for the dated component inventory evidence and fulfillment findings. Neither version yet has a complete kit-ready mechanical BOM.

Cost comparison must include labor and procurement quantities. Captive-lead cost is `2 x male plug + short cable + strain relief + termination labor`. Original cost is `2 x female PCB socket + 2 x male/male PS2 cable`. No dollar saving is claimed because a matching current Mouser quote for both complete assemblies was not obtained. The reduced number of connectors is verified by the circuit/PCB; the total-price reduction still requires those quotes.

PS/2 is connected or disconnected with the computer powered off. This design targets low-power USB wireless receivers and basic low-power USB peripherals, subject to actual enumeration/current tests. It is not a passive USB-to-PS2 cable.
