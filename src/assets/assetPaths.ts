// Files in /public are served under Vite's `base` (e.g. /namma-gramam-foundation/ on GitHub Pages),
// so every path must be prefixed with BASE_URL rather than hardcoded from the domain root.
const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`;

export const OFFICIAL_ASSETS = {
  logo: {
    src: asset('ngf-logo.png'),
    width: 1681,
    height: 534,
  },
  // Hero photo with the lower-left branch removed; the branch is a separate layer so it can sway.
  hero: {
    src: asset('ngf-hero-background-v3.png'),
    width: 1024,
    height: 822,
  },
  heroBranch: {
    src: asset('ngf-hero-branch-v2.png'),
    width: 108,
    height: 165,
  },
  beliefBackground: {
    src: asset('ngf-guiding-belief-bg.png'),
    width: 1024,
    height: 384,
  },
  storytelling: {
    src: asset('nok-storytelling.jpg'),
    width: 960,
    height: 720,
  },
  pillars: {
    education: {
      src: asset('pillar-education.jpg'),
      width: 1280,
      height: 960,
    },
    livelihood: {
      src: asset('pillar-livelihood.jpg'),
      width: 1280,
      height: 960,
    },
    community: {
      src: asset('pillar-community.jpg'),
      width: 1280,
      height: 720,
    },
  },
} as const;
