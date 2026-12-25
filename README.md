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

Share a snapshot creates a passphrase-protected URL in the browser. It includes the layout and all concepts, excluding drawings and photos. The compressed payload is encrypted with AES-GCM via Web Crypto, using a key derived with PBKDF2. The URL fragment stays client-side. Share the entire URL with the intended recipient and send the passphrase separately. Anyone with both can open the project. The recipient gets a separate, locally saved copy. Links cannot be revoked. Long links may be truncated by messaging apps. No account or paid backend is required, and edits do not sync across devices.
