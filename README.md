# RODDY hardware workshop

Website: https://disk.roddy.world/

The home page links to Classic TV, Cyber Disk, Kestrel Pocket, Commander X16 Wedge, Link Commander and Keychain Kreatures. Existing Cyber Disk inspector query links still resolve to their models.

The Link Commander preview uses the public engineering inspector and assets from `lionsarmor/link-commander-site` at commit `3b33eab1ce4859c763fc736a5ca4ee1ed6912f9d`. The model data and board drawings are served locally. The [final order checks](site/link-commander/final-checks.html) cover Rev H and Rev I. Each review directory serves the checked KiCad project, purchasing BOM, pin map, and a bare-board ZIP whose contents match the engineering fabrication manifest. The two current boards are on hold pending the electrical revisions in the audit. D–G are archived references.

Keychain Kreatures uses the Shell B assembly meshes and print package. The Kestrel Carrier A3 inspector includes isolated reader, hub and Mars adapter views and links to the separate Management A2 board study.

The Classic TV page at `classic-tv/` opens on the A3 direct HDMI build with a top-mounted Pi 5, a socketed Tang Nano 20K and a GPIO ribbon. It includes the optional-output assembly, a KiCad-derived 3D model, the board STEP, and a downloadable KiCad project with electrical and layout checks. See its assembly notes for physical qualification and converter requirements.

GitHub Pages: https://lionsarmor.github.io/cyber-disk-site/ (redirects to the custom domain).

Hardware R3 publication: five routed PCBs with actual RODDY silkscreen, separate KiCad/schematic/Gerber downloads, supplier-grouped BOM, Drive R5 mechanism and External Case R4 with Daughterboard R3. The development repository remains private.

Saved-file ERC, DRC and independent pin-map checks pass with zero unrouted connections. These are prototype files: printed/powered sample qualification and real-host emulation testing remain required. Firmware is unchanged in this hardware publication.

GitHub Actions deploys `site/` to GitHub Pages on each push to main. DNS: CNAME `disk` points to `lionsarmor.github.io`. All asset URLs are relative. Obsolete generated geometry has been removed from the current deployment; historical revisions remain in Git.

Start with `?model=pcb%2Fdock&view=b&v=hardware-r3` for the branded PCB underside, `?model=drive%2Fmotion&v=hardware-r3` for the mechanism, or `?model=external%2Fservice&v=hardware-r3` for internal wiring. Board files are at `boards.html`; verification details are at `electrical.html`.
