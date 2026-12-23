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
    targets: [
      { x: 427, y: 369, w: 36, h: 6, form: 'large' },
      { x: 675, y: 464, w: 28, h: 6, form: 'tiny' },
    ],
    cores: [
      { x: 272, y: 342 },
      { x: 585, y: 454 },
    ],
  },
  {
    name: 'Sector 02 — Laser Vents',
    hint: 'Use Large form for the high barrier and pit jump, and Tiny form to thread the narrow laser vent.',
    spawn: { x: 60, y: 410 },
    portal: { x: 875, y: 190 },
    platforms: [
      { x: 0, y: 470, w: 300, h: 70 },
      { x: 380, y: 470, w: 580, h: 70 },
      { x: 0, y: 0, w: 24, h: 540 },
      { x: 936, y: 0, w: 24, h: 540 },
      // Larger obstacle (95px tall) — requires Large form
      { x: 420, y: 375, w: 50, h: 95 },
      // Narrow passage ceiling (26px gap) — requires Tiny form
      { x: 520, y: 320, w: 200, h: 124 },
      // Upper platforms to exit (includes moving elevator platform)
      { x: 610, y: 270, w: 90, h: 20 },
      { x: 730, y: 320, w: 80, h: 18, moveY: 55, speed: 1.8 },
      { x: 820, y: 230, w: 116, h: 24 },
    ],
    hazards: [
      { x: 300, y: 520, w: 80, h: 20 },
      { x: 490, y: 405, w: 12, h: 65, moveX: 25, speed: 2.2 },
      { x: 580, y: 462, w: 80, h: 8, cycle: 2.4, duty: 0.5 },
    ],
    targets: [
      { x: 427, y: 369, w: 36, h: 6, form: 'large' },
      { x: 675, y: 464, w: 28, h: 6, form: 'tiny' },
    ],
    cores: [
      { x: 340, y: 360 },
      { x: 620, y: 454 },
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
    targets: [
      { x: 427, y: 369, w: 36, h: 6, form: 'large' },
      { x: 675, y: 464, w: 28, h: 6, form: 'tiny' },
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
    targets: [
      { x: 427, y: 369, w: 36, h: 6, form: 'large' },
      { x: 675, y: 464, w: 28, h: 6, form: 'tiny' },
    ],
    cores: [
      { x: 545, y: 322 },
      { x: 740, y: 235 },
    ],
  },
];
