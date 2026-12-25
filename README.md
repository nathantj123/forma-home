# Forma
An interactive interior design viewer built with Three.js. Use **Open plan** to select a local Forma project, or explore the sample studio. Use the room menu to visit other spaces and floors. Drag to look, use WASD or arrow keys to move, and scroll to zoom. The circular arrow returns to the starting viewpoint. Select a finish in the view or in Design studio. Changes apply across the project. Match from an image samples a color locally. Save design exports the project including its current palette.

## Local development
Run `npm ci`, `npm run build`, then `npm start`. Visit http://127.0.0.1:4173. The local server can open a private model.json at startup. Never publish that file. The Pages deployment uses the bundled app.js and a generic example. The app stores the latest project and its designs in this browser. Share creates an encrypted snapshot only when requested. A saved project includes its layout, so treat it as private.

## File format
A .forma file is JSON with name, floors, and optional design settings. All coordinates are feet. Each floor contains height, rooms (label, camera x/z, target x/z, bounds x/z/x2/z2), slabs, ceilings, walls and items. See src/demo.js for an example. Use trusted project files. Floor plan labels are navigation aids. This visualizer does not provide construction documents or certify dimensions.

## Credits
Three.js, N8AO, Lucide, postprocessing, and Manrope. Materials adapted from Poly Haven CC0 white oak veneer, oak wood planks, clay plaster, marble 01 and suburban garden. See assets for licenses.

## Photo rendering
Select the camera icon in Walkthrough and choose Render photo. The WebGL path tracer progressively accumulates 256 samples with indirect illumination and denoising. It may take several minutes and requires GPU support for floating-point render targets. Use Save PNG during or after rendering. Exit returns to the live preview.

Additional libraries include three-gpu-pathtracer and three-mesh-bvh. The sample project and generic assets are public. Only import trusted .forma files.

## Saving and sharing
Use Concepts (the layers button) to keep multiple named designs. Loading one replaces the working design. Replace and Delete require confirmation. Click a wall face to make an accent, or use Walls for the general paint color. Save design downloads a portable backup including saved concepts and any original drawings. Clearing browser data or changing devices can remove access to autosaved edits. Keep a backup.

The editor supports individual wall faces, appliance and fixture styles, separate cabinet and drawer hardware, and custom textures, color, scale, rotation, roughness and relief. Hardware choices include bar pulls, round and square knobs, mushroom knobs, T-bars, cups, edge pulls, rings, and handleless fronts.

Standalone projects offer a passphrase-protected snapshot. Sync-enabled projects offer an invitation to edit together. The compressed URL fragment is encrypted with AES-GCM via Web Crypto, using a key derived with PBKDF2. Send the link and passphrase separately. Anyone with both can open a copy, including the ability to edit if sync is configured. Only share with people you trust. Long links may be truncated by messaging apps. Private project backups also contain any linked editing access. They should never be committed to this repository.

## Optional shared design storage
The browser encrypts finishes, fixture selections, accent assignments and named concepts before sending them to the Worker. Layouts, drawings, photos, and passphrases are excluded from Worker storage. Shared projects refresh approximately every 12 seconds while visible. Offline edits queue locally. Changes to distinct settings and named designs merge when a device reconnects. For concurrent changes to the same setting the last applied write wins. Selecting a concept updates the shared working design. Camera position and the room being viewed stay local.

The Worker in sync/ uses one SQLite-backed Durable Object, an ACCESS secret and optimistic version checks. A new installation needs its own Worker deployment and randomly generated access secret plus a separate random 256-bit AES key held only by clients. Store the endpoint, bearer token and base64 AES key in the private project sync field. Never place credentials in public source. Replacing the Worker access secret disables existing invitations and backups for future writes. Previously delivered copies cannot be recalled.

Additional textures derived from Poly Haven CC0 herringbone, diagonal and rectangular parquet, grey oak veneer, patterned slate tiles, poly wool herringbone, rough linen, slate floor, smooth concrete floor, stone tiles and terrazzo tiles.

## Whole-home projects

With a private `model.json` beside `index.html`, run `npm run offline` to create `Home.private.html`. This file embeds the layout, reference drawings and assets. Keep it and any exported .forma files private. The public build contains only the sample. A project with `startMode: 1` opens in Dollhouse. Use **All floors** for a side-by-side view, **Floor plan** to check the scale bar and original drawing, or **Rooms** to walk through a space.

Room tuples can include the drawing's printed dimensions after the bounds. Irregular room boundaries use `outlines` keyed by room name, with [x,z] vertices in feet. Wall tuples accept optional thickness and base elevation after the style tag. Gap tuples accept head elevation and door swing after the type. A zero swing leaves the opening clear. For a quarter-turn staircase, the lower floor's `rise` is the floor-to-floor distance. Its `stair` defines the origin, width, run, landing end, return length and step counts. The upper floor's `stairBelow` includes those same fields and the rise for the cutaway. Walkthrough uses the lower floor's staircase throughout.
