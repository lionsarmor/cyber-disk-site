# RODDY hardware workshop

Website: https://disk.roddy.world/

The home page links to Classic TV, Cyber Disk, Kestrel Pocket, Commander X16 Wedge, Link Commander and Keychain Kreatures. Existing Cyber Disk inspector query links still resolve to their models.

Link Commander opens on the hand-solderable Rev J SMT dongle. The 3D inspector, board drawings, CAD reports, BOM and assembly RFQ all derive from the Rev J project. Revisions D–I are preserved in the [revision archive](site/link-commander/archive-boards.html).

Keychain Kreatures uses the Shell B assembly meshes and print package. The Kestrel Carrier A3 inspector includes isolated reader, hub and Mars adapter views and links to the separate Management A2 board study.

The Classic TV page at `classic-tv/` opens on the A3 direct HDMI build with a top-mounted Pi 5, a socketed Tang Nano 20K and a GPIO ribbon. It includes the optional-output assembly, a KiCad-derived 3D model, the board STEP, and a downloadable KiCad project with electrical and layout checks. See its assembly notes for physical qualification and converter requirements.

GitHub Pages: https://lionsarmor.github.io/cyber-disk-site/ (redirects to the custom domain).

The [R5 single-sided disk](https://disk.roddy.world/boards.html#single-r5) and [R5 reversible disk](https://disk.roddy.world/boards.html#ab-r5) use the [R1 spring reader](https://disk.roddy.world/boards.html#contact-r1) and [R2 internal controller](https://disk.roddy.world/boards.html#controller-r2). Earlier disk and controller downloads are available in the board library archive.

Original hardware R3 publication: five routed PCBs with actual RODDY silkscreen, separate KiCad/schematic/Gerber downloads, supplier-grouped BOM, Drive R5 mechanism and External Case R4 with Daughterboard R3. The development repository remains private.

Saved-file ERC, DRC and independent pin-map checks pass with zero unrouted connections. These are prototype files: printed/powered sample qualification and real-host emulation testing remain required. Firmware is unchanged in this hardware publication.

GitHub Actions deploys `site/` to GitHub Pages on each push to main. DNS: CNAME `disk` points to `lionsarmor.github.io`. All asset URLs are relative. Obsolete generated geometry has been removed from the current deployment; historical revisions remain in Git.

Start with `?model=pcb%2Fdock&view=b&v=hardware-r3` for the branded PCB underside, `?model=drive%2Fmotion&v=hardware-r3` for the mechanism, or `?model=external%2Fservice&v=hardware-r3` for internal wiring. Board files are at `boards.html`; verification details are at `electrical.html`.
