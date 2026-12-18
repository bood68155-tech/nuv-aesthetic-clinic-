import type { ImageLoader } from "next/image";

/**
 * Photography from Unsplash (free Unsplash License), served straight from
 * Unsplash's image CDN at the width each layout needs. Pass the photo id
 * (e.g. "photo-1551184451-76b762941ad6") as the image `src`.
 */
export const unsplashLoader: ImageLoader = ({ src, width, quality }) =>
  `https://images.unsplash.com/${src}?auto=format&fit=crop&w=${width}&q=${quality ?? 72}`;

export const PHOTOS = {
  focus: "photo-1551184451-76b762941ad6",
  diagnosis: "photo-1785861084191-3600dfc2a6d6",
  lounge: "photo-1693578538512-fc66f318c833",
  laserDevice: "photo-1598300195998-364bf445842c",
  laserHair: "photo-1700760933941-3a06a28fbf47",
  pico: "photo-1713085085470-fba013d67e65",
  injectables: "photo-1598300188904-6287d52746ad",
  facial: "photo-1616394584738-fc6e612e71b9",
  serum: "photo-1748543668687-624e058c367c",
  treatmentRoom: "photo-1797119993453-26e226f67a91",
} as const;
