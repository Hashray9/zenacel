// The share image (Open Graph, DESIGN.md §8): where it is served and its
// size. design/make-images.mjs writes the file; BaseLayout.astro points to it.
export const shareImageFile = { path: '/og-image.png', width: 1200, height: 630 } as const;
