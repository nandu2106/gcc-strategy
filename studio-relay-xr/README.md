# Studio Relay · Obsidian XR

[Open the 3D walkthrough](https://nandu2106.github.io/gcc-strategy/studio-relay-xr/)

Follow a fictional wheel broadcast through fourteen stations in one room. The first eight cover the stage, three camera angles, SDI cabling, an ATEM switcher, Ultimatte keying, dual encoders, the LAN and an edge router. The amber fiber crosses the studio floor to a wall of six connected demonstrations. The full guided tour lasts 2 minutes and 44 seconds.

[Start at the router](https://nandu2106.github.io/gcc-strategy/studio-relay-xr/?scene=router) · [Trace the fiber](https://nandu2106.github.io/gcc-strategy/studio-relay-xr/?scene=router&view=fiber) · [See the full route](https://nandu2106.github.io/gcc-strategy/studio-relay-xr/?scene=gateways&view=route) · [Watch the player](https://nandu2106.github.io/gcc-strategy/studio-relay-xr/?scene=player)

## From the router to the player

| Station | What to watch |
| --- | --- |
| 09 · Fiber | A carrier cross-connect meets the AWS port. The private route uses a transit virtual interface with BGP. |
| 10 · Gateways | The Direct Connect gateway is associated with AWS Transit Gateway. The transit gateway routes the feed to the media VPC. |
| 11 · VPC | A VPC attachment connects the media network. Two receivers display the A and B feeds. |
| 12 · Origin | The cloud prepares three resolutions. The origin serves an HLS playlist and video segments. |
| 13 · CDN | CloudFront serves the player's HTTPS requests and fetches uncached segments from the origin. |
| 14 · Player | A seated viewer watches the studio's live program. The displayed result comes from the wheel's stopping angle. |

Use **Fiber path** at 08 or 09 for a side view across the room. **Full route** shows the six delivery stations together. **Close-up** returns to the selected station. At 14, **Screen view** brings the monitor into focus.

## Taking the tour

Select **Start tour** for the full sequence. Select a chapter for a single scene. Scrub through an action with the timeline, and replay it with the circular control. Use the speaker for optional narration. The settings dialog lists voices supplied by your browser.

- In Cameras and ATEM, choose a shot. In Ultimatte, compare the foreground with the keyed result.
- In Encoders, try **Take A offline**. Only the A output stops. Choose **Restore A** or change scenes to reset.
- Use **Signal paths** to see every route. Amber shows SDI and fiber, teal shows local and private connections, violet shows media processing and blue shows routed IP and delivery.
- In **Explore**, drag to look around and use W, A, S and D to walk. Q and E adjust height. Scroll to zoom. A touch joystick appears on phones.

## Quest controls

Open the link in the headset browser, select **Enter VR**, and allow the immersive session. Open **Scenes** to jump to a standing position. The tour leaves the pitch of your view under headset control.

| Control | Action |
| --- | --- |
| Left stick | Walk |
| Right stick | Turn in 30° steps |
| Trigger | Select a button with the pointer |
| Hold **A** on the right or **X** on the left | Aim the menu. Move the same stick up or down to adjust distance. Release the button to pin it in the room. |
| **B** on the right or **Y** on the left | Clear the pin and recall the menu in front of you, even when hidden |
| Grip | Hide or show the menu while keeping its pin |

**Pin here** and **Release pin** also work with the trigger. A pin stays in place when walking, turning and switching scenes. It lasts until released, recalled or the VR session ends. For a recording, use grip to hide controls and use B or Y to bring them back at your new location.

## Reading the model

The host spins the wheel. Joining the round does not remotely drive a physical motor. The studio view shows the finished set. The production monitors switch between an example green backing and a rendered background, using synchronized cameras in the same scene. Signal pulses are slowed for visibility. The spin is replayed at selected stages. The rack artwork, layout, equipment behavior, codec settings and traffic are illustrative. The cloud stations illustrate one possible architecture. Direct Connect carries the private contribution feed. Viewer delivery uses CloudFront over the public internet. Everything runs in the browser with simulated traffic and a local 3D program feed. No production video, accounts, network addresses or real game services are connected.

- [ATEM program outputs](https://documents.blackmagicdesign.com/UserManuals/ATEM_Production_Studio_Switchers_Manual.pdf#page=30)
- [Ultimatte keying](https://documents.blackmagicdesign.com/UserManuals/UltimatteManual.pdf#page=39)
- [AWS transit virtual interface and gateway associations](https://docs.aws.amazon.com/directconnect/latest/UserGuide/direct-connect-transit-gateways.html)
- [CloudFront live streaming](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/live-streaming.html)
- [WebXR Quest Touch button mapping](https://github.com/immersive-web/webxr-input-profiles/blob/main/packages/registry/profiles/oculus/oculus-touch-v3.json)

## Development

The deployed files include the runtime, original scene geometry, two rigged characters, local fonts and a WebAssembly software renderer for devices without WebGL 2. The characters use CC0 MakeHuman data. See the included credits for licenses.

Serve the directory over HTTPS or localhost. To rebuild after editing the modules in `src`, use Node 22+ and run `npm ci`, `npm run build` and `node checks.mjs`. The checks include simulated controllers and poses. A real headset is needed to evaluate frame rate, comfort and browser support.

The renderer binary is included. To rebuild it with Zig 0.13 from this folder, run the following command. For a checkout with a separate static output folder, put the binary in that folder.

```sh
zig cc -O3 -ffast-math -nostdlib -target wasm32-freestanding -Wl,--no-entry -Wl,--export=mesh -Wl,--export=skin -Wl,--export=mips -Wl,--export=begin -Wl,--export=__heap_base -o raster.wasm src/raster.c
```

