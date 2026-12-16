# Studio Relay · Obsidian XR

[Open the 3D walkthrough](https://nandu2106.github.io/gcc-strategy/studio-relay-xr/)

Follow an original, fictional wheel broadcast through ten views. The tour covers the studio floor, three angles, SDI cabling, the ATEM program bus, an Ultimatte-style key, A/B encoding, the LAN, the edge router, AWS Direct Connect and playback. This is a learning simulation. No camera, financial, game or infrastructure services are connected.

## Taking the tour

Select **Start tour** for the full sequence. Select a chapter for a single scene. Scrub through an action with the timeline, and replay it with the circular control. Use the speaker for optional narration. The settings dialog lists voices supplied by your browser.

- In Cameras and ATEM, choose a shot. In Ultimatte, compare the foreground with the keyed result.
- In Encoders, try **Take A offline**. Only the A output stops. Choose **Restore A** or change scenes to reset.
- Use **Signal paths** to see every route. Amber shows SDI and fiber, teal shows LAN traffic and blue shows routed IP.
- In **Explore**, drag to look around and use W, A, S and D to walk. Q and E adjust height. Scroll to zoom. A touch joystick appears on phones.
- On a WebXR headset, use **Enter VR**. The left thumbstick moves and the right turns in 30 degree steps. Triggers select menu actions. Squeeze a grip to hide the menu, then squeeze again to place it in front of you. The tour moves between standing points without animating head rotations.

## Reading the model

The host spins the wheel. Joining the round does not remotely drive a physical motor. The studio view shows the finished set. The production monitors switch between an example green backing and a rendered background, using synchronized cameras in the same scene. Signal pulses are slowed for visibility. The spin is replayed at selected stages. The rack artwork, layout, equipment behavior, codec settings and traffic are illustrative. The network view represents a logical route. Direct Connect carries private contribution traffic, and a separate delivery service serves the viewer.

- [ATEM program outputs](https://documents.blackmagicdesign.com/UserManuals/ATEM_Production_Studio_Switchers_Manual.pdf#page=30)
- [Ultimatte keying](https://documents.blackmagicdesign.com/UserManuals/UltimatteManual.pdf#page=39)
- [AWS transit virtual interface and gateway associations](https://docs.aws.amazon.com/directconnect/latest/UserGuide/direct-connect-transit-gateways.html)

## Development

The deployed files include the runtime, original scene geometry, a rigged character, local fonts and a WebAssembly software renderer for devices without WebGL 2. The character uses CC0 MakeHuman data. See the included credits for licenses.

Serve the directory over HTTPS or localhost. To rebuild after editing the modules in `src`, use Node 22+ and run `npm ci`, `npm run build` and `node checks.mjs`. The checks include simulated controllers and poses. A real headset is needed to evaluate frame rate, comfort and browser support.

The renderer binary is included. To rebuild it with Zig 0.13 from this folder, run the following command. For a checkout with a separate static output folder, put the binary in that folder.

```sh
zig cc -O3 -ffast-math -nostdlib -target wasm32-freestanding -Wl,--no-entry -Wl,--export=mesh -Wl,--export=skin -Wl,--export=mips -Wl,--export=begin -Wl,--export=__heap_base -o raster.wasm src/raster.c
```

