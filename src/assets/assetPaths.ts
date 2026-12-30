// Files in /public are served under Vite's `base` (/ on the live server, /namma-gramam-foundation/ by default),
// so every path must be prefixed with BASE_URL rather than hardcoded from the domain root.
const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`;

interface Picture {
  src: string;
  width: number;
  height: number;
}

// The control panel can replace the photos: see src/data/siteContent.ts.
export const OFFICIAL_ASSETS = {
  logo: {
    src: asset('ngf-logo.png'),
    width: 840,
    height: 267,
  },
  // Hero photo with its branches removed; the branches are separate layers so they can sway.
  hero: {
    src: asset('ngf-hero-background-v4.webp'),
    width: 1024,
    height: 822,
  },
  // Top-left canopy, in three clusters that sway separately (x offsets in photo pixels)
  heroCanopy: [
    { src: asset('ngf-hero-canopy-1.webp'), x: 0, width: 251, height: 253 },
    { src: asset('ngf-hero-canopy-2.webp'), x: 251, width: 141, height: 130 },
    { src: asset('ngf-hero-canopy-3.webp'), x: 392, width: 179, height: 91 },
  ],
  heroBranch: {
    src: asset('ngf-hero-branch-v2.webp'),
    width: 108,
    height: 165,
  },
  /** The same for NGF's own hero photo of December 2026: the photo without its leaves, and the leaves cut out of it.
   *  The cut-outs reach past the photo's left and top edge, so no straight edge shows while they swing. */
  hero2Background: {
    src: asset('ngf-hero2-background.webp'),
    width: 1280,
    height: 1024,
  },
  hero2Canopy: [
    { src: asset('ngf-hero2-canopy-1.webp'), x: -24, width: 290, height: 280 },
    { src: asset('ngf-hero2-canopy-2.webp'), x: 266, width: 126, height: 152 },
    { src: asset('ngf-hero2-canopy-3.webp'), x: 392, width: 224, height: 110 },
  ],
  hero2Branch: {
    src: asset('ngf-hero2-branch.webp'),
    width: 170,
    height: 275,
  },
  beliefBackground: {
    src: asset('ngf-guiding-belief-bg.webp'),
    width: 1024,
    height: 384,
  },
  storytelling: {
    src: asset('nok-storytelling.webp'),
    width: 960,
    height: 720,
  },
  pillars: {
    education: {
      src: asset('pillar-education.webp'),
      width: 1280,
      height: 960,
    },
    livelihood: {
      src: asset('pillar-livelihood.webp'),
      width: 1280,
      height: 960,
    },
    community: {
      src: asset('pillar-community.webp'),
      width: 1280,
      height: 720,
    },
  },
} satisfies Record<string, Picture | object>;
