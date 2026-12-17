# 3D portrait models

`female-bust.glb` and `male-bust.glb` are realistic, fully coloured
head-and-shoulders portraits (a blonde woman with her hair tied back in a
ponytail, and a blond man with short hair), used by the 3D treatment studio
(`src/components/3d/FaceTreatment3D.tsx`).

## Source and licence

Both were baked from the MakeHuman assets exported by
[kblood/CharacterCreator](https://github.com/kblood/CharacterCreator)
(`output/base_body.glb`, `hair_ponytail01.glb`, `hair_short02.glb`,
`clothing_tshirt.glb`). Its generated `output/` files and the MakeHuman system
assets they use (body, skin texture, eyes, eyebrows, eyelashes, hair, T-shirt)
are released under **CC0 1.0** (public domain): free for commercial use, no
attribution required.

## What the bake does

- Applies the MakeHuman macro and face morphs (gender, ideal proportions,
  cheekbones, eyes, lips, nose, jaw, chin) for model-like faces.
- Poses the arms from the A-pose into a relaxed hang using the skeleton, then
  cuts the portrait with one chest plane and closes the cut.
- Subdivides and smooths the skin on the position-welded surface (UVs
  interpolated), with welded normals, so UV seams never show cracks.
- Bakes the colour tints into the textures: natural skin, blonde hair, blue
  irises, soft lip tint and a plain cotton T-shirt. The hair colour is bled into
  transparent texels so the hairline has no white halo.

The facial zone anchors (01–08) in `FaceTreatment3D.tsx` were measured on these
meshes (eye centres and the front profile), in model-space metres.
