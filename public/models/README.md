# 3D portrait models

`female-bust.glb` and `male-bust.glb` are realistic, fully coloured
head-and-shoulders portraits used by the 3D treatment studio
(`src/components/3d/FaceTreatment3D.tsx`):

- **Female**: fair skin with light freckles, light-blue eyes, nude-pink lips,
  black hair slicked back into a messy high bun with parted curtain bangs and
  face-framing wisps, gold hoop earrings and a black roll-neck top.
- **Male**: lean face with a defined jaw, grey-blue eyes, light stubble, a
  short dark textured cut with a soft swept fringe, and a heather-grey T-shirt.

They are original characters (not likenesses of real people).

## Source and licence

The bodies, skin texture, eyes, brows, lashes and T-shirt were baked from the
MakeHuman assets exported by
[kblood/CharacterCreator](https://github.com/kblood/CharacterCreator)
(`output/base_body.glb`, `clothing_tshirt.glb`), released under **CC0 1.0**
(public domain): free for commercial use, no attribution required.
The hair, bun, roll-neck collar, earrings and fabric/strand textures were
generated procedurally for this project.

## What the bake does

- Applies MakeHuman macro and face morphs for model-like features.
- Poses the arms from the A-pose into a relaxed hang using the skeleton, then
  cuts the portrait with one chest plane and closes the cut.
- Subdivides and smooths the skin on the position-welded surface (UVs
  interpolated), with welded normals, so UV seams never show cracks.
- Builds solid, opaque hair: the scalp cut cleanly along a smooth hairline,
  pushed out into a full volume with a closed rim (no see-through gaps or
  shaved-looking edges), a coiled bun, and fringe/bang locks laid on the face.
- Bakes colour into the textures: skin tone, freckles or stubble, lip tint,
  iris colour and a darkened scalp under the hairline.

The facial zone anchors (01–08) in `FaceTreatment3D.tsx` were measured on these
meshes (eye centres and the front profile), in model-space metres.
