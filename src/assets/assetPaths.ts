// Files in /public are served under Vite's `base` (e.g. /namma-gramam-foundation/ on GitHub Pages),
// so every path must be prefixed with BASE_URL rather than hardcoded from the domain root.
const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`;

export const OFFICIAL_ASSETS = {
  logo: {
    src: asset('ngf-logo.jpeg'),
    width: 1280,
    height: 1280,
  },
  hero: {
    src: asset('ngf-hero.jpeg'),
    width: 1280,
    height: 853,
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
