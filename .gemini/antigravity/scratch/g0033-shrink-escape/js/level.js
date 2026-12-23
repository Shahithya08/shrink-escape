export const LEVELS = [
  {
    name: 'Sector 01 — Tight Squeeze',
    hint: 'Use Large form to clear the high barrier, then Tiny form (Shift / S) to slip under the gate.',
    spawn: { x: 70, y: 410 },
    portal: { x: 860, y: 430 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 0, y: 0, w: 24, h: 540 },
      { x: 936, y: 0, w: 24, h: 540 },
      // Obstacle 1: High barrier (95px tall) — requires Large form jump
      { x: 240, y: 375, w: 64, h: 95 },
      // Obstacle 2: Low bulkhead (26px gap) — requires Tiny form
      { x: 520, y: 260, w: 130, h: 184 },
    ],
    hazards: [],
    cores: [
      { x: 272, y: 342 },
      { x: 585, y: 454 },
    ],
  },
  {
    name: 'Sector 02 — Laser Vents',
    hint: 'Grow for higher jumps, shrink to crawl through narrow vents.',
    spawn: { x: 60, y: 410 },
    portal: { x: 875, y: 200 },
    platforms: [
      { x: 0, y: 470, w: 340, h: 70 },
      { x: 420, y: 470, w: 540, h: 70 },
      { x: 0, y: 0, w: 24, h: 540 },
      { x: 936, y: 0, w: 24, h: 540 },
      // Vent ceiling
      { x: 500, y: 320, w: 220, h: 124 },
      // Upper ledge to portal
      { x: 760, y: 240, w: 176, h: 24 },
      { x: 610, y: 270, w: 90, h: 20 },
    ],
    hazards: [
      { x: 340, y: 520, w: 80, h: 20 },
      { x: 560, y: 462, w: 90, h: 8, cycle: 2.4, duty: 0.5 },
    ],
    cores: [
      { x: 380, y: 390 },
      { x: 655, y: 238 },
    ],
  },
  {
    name: 'Sector 03 — Vertical Shaft',
    hint: 'Ascend the shaft and thread the upper laser corridor.',
    spawn: { x: 70, y: 410 },
    portal: { x: 870, y: 120 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 0, y: 0, w: 24, h: 540 },
      { x: 936, y: 0, w: 24, h: 540 },
      // Step 1
      { x: 220, y: 390, w: 130, h: 22 },
      // Step 2
      { x: 70, y: 300, w: 120, h: 22 },
      // Step 3
      { x: 260, y: 215, w: 160, h: 22 },
      // Upper corridor with tight gap
      { x: 480, y: 160, w: 456, h: 24 },
      { x: 560, y: 60, w: 160, h: 74 },
    ],
    hazards: [
      { x: 420, y: 462, w: 160, h: 8 },
      { x: 620, y: 152, w: 40, h: 8 },
    ],
    cores: [
      { x: 130, y: 268 },
      { x: 640, y: 142 },
    ],
  },
  {
    name: 'Sector 04 — The Gauntlet',
    hint: 'Combine mid-air size shifts with precision jumps to escape.',
    spawn: { x: 60, y: 410 },
    portal: { x: 880, y: 140 },
    platforms: [
      { x: 0, y: 470, w: 210, h: 70 },
      { x: 0, y: 0, w: 24, h: 540 },
      { x: 936, y: 0, w: 24, h: 540 },
      // Floating islands
      { x: 290, y: 410, w: 110, h: 22 },
      { x: 470, y: 340, w: 150, h: 22 },
      // Tight mid-air gate
      { x: 510, y: 180, w: 70, h: 134 },
      // Final climb
      { x: 690, y: 270, w: 100, h: 22 },
      { x: 810, y: 185, w: 126, h: 24 },
    ],
    hazards: [
      { x: 210, y: 525, w: 726, h: 15 },
      { x: 330, y: 402, w: 30, h: 8 },
      { x: 540, y: 314, w: 10, h: 26, cycle: 2.0, duty: 0.55 },
    ],
    cores: [
      { x: 545, y: 322 },
      { x: 740, y: 235 },
    ],
  },
];
