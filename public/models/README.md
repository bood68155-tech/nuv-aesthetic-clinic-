# 3D portrait models

`female-bust.glb` and `male-bust.glb` are realistic, fully coloured
head-and-shoulders portraits used by the 3D treatment studio
(`src/components/3d/FaceTreatment3D.tsx`):

- **Female**: fair skin, light-blue eyes, blonde hair in a high messy bun with
  loose face-framing strands.
- **Male**: light-brown textured hair, blue eyes and light stubble.

They are original characters generated from AI-made concept images (not
likenesses of real people), converted to 3D with an image-to-3D service.
Check that service's licence terms before reusing the models elsewhere.

## Web optimisation

The raw exports were ~65 MB each (1.2–1.5 M triangles, 4K PNG texture).
For the site they were processed as follows:

- The display pedestal was cut away and the chest cut closed with a cap mesh
  (`Cap`); the head mesh is named `Bust`.
- Both busts were rebuilt as ~40k-triangle meshes with a fresh UV atlas, and
  the colour was baked from the full-resolution scan (the original atlases
  were too fragmented to simplify cleanly).
- Textures: 2048² WebP. Geometry: meshopt compression with quantised
  attributes (`EXT_meshopt_compression`, decoded by drei's `useGLTF`).

Final sizes: ~1 MB (female) and ~1.3 MB (male). The viewer renders on
demand (only while the model is being rotated) with a standard material.

The facial zone anchors (01–08), chin and crown heights in
`FaceTreatment3D.tsx` were measured on these meshes from MediaPipe Face Mesh
landmarks on an orthographic front render, in model-space metres.
