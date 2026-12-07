// Understory's line icons. One 24 by 24 grid, one line 1.5 wide, round ends and joins, in currentColor.
// Shapes marked W are Woodland's own, copied unchanged from jeffries/design-site/icons.
// Small filled dots (eyes, a lit moon) are the only fills, as in Woodland.
const F = 'fill="currentColor" stroke="none"';
const ICONS = {
  // Woodland's own
  plus: ["W", '<path d="M12 5V19M5 12H19"/>'],
  check: ["W", '<path d="M5 12.5L10 17.5L19 7"/>'],
  x: ["W", '<path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5"/>'],
  strike: ["W", '<path d="M4 12H20"/><path d="M8 7.5H16M8 16.5H16" stroke-dasharray="0.1 4"/>'],
  gear: [
    "W",
    '<path d="M18.82 13.57L21.51 13.34L21.51 10.66L18.82 10.43L17.94 8.29L19.67 6.22L17.78 4.33L15.71 6.06L13.57 5.18L13.34 2.49L10.66 2.49L10.43 5.18L8.29 6.06L6.22 4.33L4.33 6.22L6.06 8.29L5.18 10.43L2.49 10.66L2.49 13.34L5.18 13.57L6.06 15.71L4.33 17.78L6.22 19.67L8.29 17.94L10.43 18.82L10.66 21.51L13.34 21.51L13.57 18.82L15.71 17.94L17.78 19.67L19.67 17.78L17.94 15.71Z"/><circle cx="12" cy="12" r="3.2"/>',
  ],
  user: [
    "W",
    `<path d="M12 3C8 3 5.5 6.5 5.5 11C5.5 13 6 14.5 7 15.8L3.5 21H20.5L17 15.8C18 14.5 18.5 13 18.5 11C18.5 6.5 16 3 12 3z"/><ellipse cx="12" cy="11" rx="3.4" ry="4.2"/><circle cx="10.6" cy="11.2" r="0.7" ${F}/><circle cx="13.4" cy="11.2" r="0.7" ${F}/>`,
  ],
  smoke: ["W", '<path d="M9 21V17H15V21"/><path d="M12 14c-2-1.5 2-3 0-4.5s2-3 0-4.5"/>'],
  dust: [
    "W",
    `<path d="M9 18c-2 0-3-.5-4-2M15 18c2 0 3-.5 4-2"/><path d="M7.5 12.5c-1.5 0-2.5-.5-3.5-1.5M16.5 12.5c1.5 0 2.5-.5 3.5-1.5" stroke-dasharray="0.1 3"/><circle cx="12" cy="18.5" r="0.9" ${F}/>`,
  ],
  flag: [
    "W",
    '<path d="M6 21V4"/><path d="M6 5c3-1.5 5 1.5 8 0s3 0 4-.5v7c-1 .5-1-1-4 .5s-5-1.5-8 0"/>',
  ],
  eyes: ["W", `<circle cx="9.8" cy="12" r="1" ${F}/><circle cx="14.2" cy="12" r="1" ${F}/>`],
  fir: [
    "W",
    '<path d="M12 2.5L8 8.5H10L6 14H9L5 19.5H19L15 14H18L14 8.5H16Z"/><path d="M12 19.5V22"/>',
  ],
  oldtree: [
    "W",
    '<path d="M6.5 13.5A4.5 4.5 0 0 1 7.5 5A5 5 0 0 1 16.5 5A4.5 4.5 0 0 1 17.5 13.5Z"/><path d="M10 13.5V19L8 21.5M14 13.5V19L16 21.5"/>',
  ],
  sycamore: [
    "W",
    '<path d="M12 22V9M12 13.5L8 8.5L6 8M12 11L16 6.5L18 7M12 9L10.5 4M12 9L13.5 3.5"/>',
  ],
  mushroom: [
    "W",
    '<path d="M6 12A6 5 0 0 1 18 12Z"/><path d="M10.5 12V17A1.5 1.5 0 0 0 13.5 17V12"/>',
  ],
  web: [
    "W",
    '<path d="M12 3V21M3 12H21M5.64 5.64L18.36 18.36M18.36 5.64L5.64 18.36"/><path d="M12 4L17.66 6.34L20 12L17.66 17.66L12 20L6.34 17.66L4 12L6.34 6.34Z"/><path d="M12 8L14.83 9.17L16 12L14.83 14.83L12 16L9.17 14.83L8 12L9.17 9.17Z"/>',
  ],
  mound: [
    "W",
    '<path d="M3 19A9 8 0 0 1 21 19Z"/><path d="M12 11V9M9 12.2L8.2 10.6M15 12.2L15.8 10.6"/>',
  ],
  log: [
    "W",
    '<path d="M5.5 9.5H18A1.6 3 0 0 1 18 15.5H5.5"/><ellipse cx="5.5" cy="12.5" rx="1.6" ry="3"/><path d="M12 9.5L13 7"/>',
  ],
  mist: ["W", '<path d="M3 9q2-1.5 4 0t4 0t4 0M8 13q2-1.5 4 0t4 0t4 0M4 17q2-1.5 4 0t4 0t4 0"/>'],
  pool: ["W", '<ellipse cx="12" cy="13" rx="9" ry="5.5"/><path d="M7 12A5 2.5 0 0 1 10.5 10.2"/>'],
  stone: [
    "W",
    '<path d="M8 21V8A4 4 0 0 1 16 8V21Z"/><path d="M12 9V16M12 11L14 9.5M12 13.5L10 15"/>',
  ],
  cave: [
    "W",
    `<path d="M3 20A9 11 0 0 1 21 20Z"/><path d="M8.5 20V16.5A3.5 3.5 0 0 1 15.5 16.5V20"/><circle cx="10.8" cy="17" r="0.7" ${F}/><circle cx="13.2" cy="17" r="0.7" ${F}/>`,
  ],
  spider: [
    "W",
    `<circle cx="12" cy="11.5" r="4.2"/><circle cx="10.3" cy="11" r="1.2"/><circle cx="13.7" cy="11" r="1.2"/><path d="M8.6 9L6.5 6.5L6.2 3.5M7.9 10.8L4.8 9.5L2.8 11M7.9 12.6L4.6 13.8L3 17M9 14.4L7 17.2L7.2 20.5M15.4 9L17.5 6.5L17.8 3.5M16.1 10.8L19.2 9.5L21.2 11M16.1 12.6L19.4 13.8L21 17M15 14.4L17 17.2L16.8 20.5"/>`,
  ],
  spiderling: [
    "W",
    `<path d="M12 2V9"/><circle cx="12" cy="12" r="3"/><path d="M9.3 10.5L6 8M9 12H5.5M9.3 13.5L6 16M10.5 14.6L9 18M14.7 10.5L18 8M15 12H18.5M14.7 13.5L18 16M13.5 14.6L15 18"/><circle cx="11" cy="11.6" r="0.6" ${F}/><circle cx="13" cy="11.6" r="0.6" ${F}/>`,
  ],
  // The ten Nordic houses, one per machine
  "stave-church": [
    "W",
    '<path d="M5 21V16H19V21M3 21H21"/><path d="M3.5 16L7 12.5H17L20.5 16z"/><path d="M8.5 12.5V10H15.5V12.5"/><path d="M6.5 10L9.5 7H14.5L17.5 10z"/><path d="M10.5 7L12 2.5L13.5 7"/><path d="M11 21V18.7a1 1 0 0 1 2 0V21"/>',
  ],
  longhouse: [
    "W",
    '<path d="M2.5 14.5C6 7.5 18 7.5 21.5 14.5z"/><path d="M4.5 14.5V19.5H19.5V14.5"/><path d="M10.8 19.5V16.5H13.2V19.5"/><path d="M8 11.2V14.5M16 11.2V14.5"/>',
  ],
  storehouse: [
    "W",
    '<path d="M3 8.5L12 3.5L21 8.5z"/><path d="M4.5 8.5V13H19.5V8.5"/><path d="M7.5 13V18H16.5V13"/><path d="M8.5 18V21M15.5 18V21"/><path d="M11 18V15.5H13V18"/>',
  ],
  "turf-house": [
    "W",
    '<path d="M2.5 20.5L12 8.5L21.5 20.5z"/><path d="M6.9 14.2L6 12.3M9.4 11L8.8 9M12 8.5V5.8M14.6 11L15.2 9M17.1 14.2L18 12.3"/><path d="M10.5 20.5V17a1.5 1.5 0 0 1 3 0V20.5"/>',
  ],
  boathouse: [
    "W",
    '<path d="M4 19L13.8 3.5M20 19L10.2 3.5"/><path d="M9 19V16a3 3 0 0 1 6 0V19"/><path d="M2.5 21.3q1.6-1.6 3.2 0t3.2 0t3.2 0t3.2 0t3.2 0t3.2 0"/>',
  ],
  watchtower: [
    "W",
    '<path d="M6.5 8L12 3.5L17.5 8z"/><path d="M8 8V12H16V8M6.5 12H17.5"/><path d="M10 12L8 21M14 12L16 21"/><path d="M9.3 15.5L15.5 19M14.7 15.5L8.5 19"/><path d="M11 10H13"/>',
  ],
  "mead-hall": [
    "W",
    '<path d="M2 14.5L12 4.5L22 14.5"/><path d="M12 4.5L14.3 2.2M12 4.5L9.7 2.2"/><path d="M4.5 12.2V21H19.5V12.2"/><path d="M9.5 21V16.5a2.5 2.5 0 0 1 5 0V21"/>',
  ],
  smithy: [
    "W",
    '<path d="M2.5 14.5L14 10.5"/><path d="M3.5 14.2V21H19V6.5H14V21"/><path d="M6.5 21V17.5H10.5V21"/><path d="M16.5 4.2c0-1.3 1.8-1.3 1.8-2.7"/>',
  ],
  belfry: [
    "W",
    `<path d="M7 21L9 11.5H15L17 21z"/><path d="M9.8 11.5V8M14.2 11.5V8"/><path d="M8 8H16L12 2.5z"/><circle cx="12" cy="9.8" r="0.9" ${F}/>`,
  ],
  windmill: [
    "W",
    '<path d="M9.5 21V11L12 9L14.5 11V21M8 21H16"/><path d="M6.5 2.5L17.5 13.5M17.5 2.5L6.5 13.5"/>',
  ],

  // Drawn for Understory in the same hand
  search: ["U", '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15L20.5 20.5"/>'],
  back: ["U", '<path d="M14.5 6L8.5 12L14.5 18"/>'],
  forward: ["U", '<path d="M9.5 6L15.5 12L9.5 18"/>'],
  down: ["U", '<path d="M6.5 9.5L12 15L17.5 9.5"/>'],
  sidebar: ["U", '<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M9 5V19"/>'],
  lantern: [
    "U",
    '<circle cx="12" cy="3.6" r="1.1"/><path d="M8.5 7H15.5"/><rect x="8" y="7" width="8" height="11" rx="2.5"/><path d="M12 10.5c-1.2 1.5-1.2 3 0 4c1.2-1 1.2-2.5 0-4z"/><path d="M9.5 20.5H14.5"/>',
  ],
  terminal: [
    "U",
    '<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M7 9.5L10 12L7 14.5M12.5 15H17"/>',
  ],
  diff: [
    "U",
    '<rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M12 7V13M9 10H15M9 16.5H15"/>',
  ],
  twig: [
    "U",
    '<path d="M7 21V3"/><path d="M7 15C7 11 16.5 12.5 16.5 7.5"/><circle cx="16.5" cy="5.5" r="2"/><path d="M7 8.5L4.5 6.5"/>',
  ],
  commit: ["U", '<circle cx="12" cy="12" r="3.5"/><path d="M3 12H8.5M15.5 12H21"/>'],
  push: ["U", '<path d="M12 14V3.5M8 7.5L12 3.5L16 7.5"/><path d="M4 20.5A8 5 0 0 1 20 20.5Z"/>'],
  pull: ["U", '<path d="M12 3V13M8 9L12 13L16 9"/><path d="M4 20.5A8 5 0 0 1 20 20.5Z"/>'],
  merge: [
    "U",
    '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7V17M18 17V10C18 7.5 16.5 6 14 6H11M13 4L11 6L13 8"/>',
  ],
  rings: [
    "U",
    '<ellipse cx="12" cy="8.5" rx="8" ry="4"/><ellipse cx="12" cy="8.5" rx="4.5" ry="2"/><path d="M4 8.5V15.5C4 17.7 7.6 19.5 12 19.5S20 17.7 20 15.5V8.5"/><path d="M11.6 8.5H12.4"/>',
  ],
  moon: ["U", '<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5A6 6 0 0 0 19 14.5Z"/>'],
  sun: [
    "U",
    '<circle cx="12" cy="12" r="4"/><path d="M12 3V5M12 19V21M3 12H5M19 12H21M5.6 5.6L7 7M17 17L18.4 18.4M5.6 18.4L7 17M17 7L18.4 5.6"/>',
  ],
  pin: ["U", '<path d="M12 21V14.5"/><path d="M7.5 14.5H16.5L15 9.5L16.5 4H7.5L9 9.5Z"/>'],
  folder: [
    "U",
    '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10L12 7.5H18.5A2.5 2.5 0 0 1 21 10V17.5A2.5 2.5 0 0 1 18.5 20H5.5A2.5 2.5 0 0 1 3 17.5Z"/>',
  ],
  send: ["U", '<path d="M12 19V5M6.5 10.5L12 5L17.5 10.5"/>'],
  stop: ["U", '<rect x="6.5" y="6.5" width="11" height="11" rx="2.5"/>'],
  attach: [
    "U",
    '<path d="M16.5 7.5L9 15A2 2 0 0 0 12 18L19 11A4 4 0 0 0 13.5 5.5L6.5 12.5A6 6 0 0 0 15 21"/>',
  ],
  mic: [
    "U",
    '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11A6.5 6.5 0 0 0 18.5 11M12 17.5V21"/>',
  ],
  "effort-low": [
    "U",
    `<circle cx="12" cy="12" r="7"/><path d="M12 5A7 7 0 0 1 12 19A5 7 0 0 0 12 5Z" ${F}/>`,
  ],
  "effort-medium": ["U", `<circle cx="12" cy="12" r="7"/><path d="M12 5A7 7 0 0 1 12 19Z" ${F}/>`],
  "effort-high": [
    "U",
    `<circle cx="12" cy="12" r="7"/><path d="M12 5A7 7 0 0 1 12 19A3.5 7 0 0 1 12 5Z" ${F}/>`,
  ],
  "effort-max": ["U", `<circle cx="12" cy="12" r="7" ${F}/>`],
  plan: [
    "U",
    `<path d="M4 19C8 19 8 12 12 12S16 5 20 5" stroke-dasharray="0.1 3.2"/><circle cx="4" cy="19" r="1.6"/><circle cx="20" cy="5" r="1.6" ${F}/>`,
  ],
  copy: [
    "U",
    '<rect x="8.5" y="8.5" width="11" height="12" rx="2.5"/><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H7A2.5 2.5 0 0 0 4.5 6V13A2.5 2.5 0 0 0 7 15.5H8.5"/>',
  ],
  more: [
    "U",
    `<circle cx="6" cy="12" r="1.1" ${F}/><circle cx="12" cy="12" r="1.1" ${F}/><circle cx="18" cy="12" r="1.1" ${F}/>`,
  ],
  out: [
    "U",
    '<path d="M13 4.5H19.5V11M19.5 4.5L11 13"/><path d="M17 14.5V17.5A2.5 2.5 0 0 1 14.5 20H6.5A2.5 2.5 0 0 1 4 17.5V9.5A2.5 2.5 0 0 1 6.5 7H9.5"/>',
  ],
  speak: [
    "U",
    '<path d="M4 9.5H7.5L12 5.5V18.5L7.5 14.5H4Z"/><path d="M15.5 9q1.5 3 0 6M18.5 7q3 5 0 10"/>',
  ],
  bell: [
    "U",
    '<path d="M6.5 16.5V11A5.5 5.5 0 0 1 17.5 11V16.5L19 18H5Z"/><path d="M10 20.5A2 2 0 0 0 14 20.5"/>',
  ],
  window: [
    "U",
    `<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M3 9H21"/><circle cx="6" cy="6.8" r="0.6" ${F}/><circle cx="8" cy="6.8" r="0.6" ${F}/>`,
  ],
  page: [
    "U",
    '<path d="M14 3.5H8A2.5 2.5 0 0 0 5.5 6V18A2.5 2.5 0 0 0 8 20.5H16A2.5 2.5 0 0 0 18.5 18V8Z"/><path d="M14 3.5V8H18.5M9 12.5H15M9 16H13"/>',
  ],
  quill: [
    "U",
    '<path d="M4.5 20.5C7 13 11 7.5 19.5 3.5C18.5 10 14.5 14.5 8.5 15.5"/><path d="M9.5 12.5H13.5"/>',
  ],
  run: ["U", '<path d="M5 7L10 12L5 17M12 17.5H19"/>'],
  globe: [
    "U",
    '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12H20.5M12 3.5C9 7 9 17 12 20.5M12 3.5C15 7 15 17 12 20.5"/>',
  ],
  hammer: [
    "U",
    '<path d="M13 9.5L5 17.5A1.8 1.8 0 0 0 7.5 20L15.5 12"/><path d="M11.5 6L15 2.5L21.5 9L18 12.5Z"/>',
  ],
  image: [
    "U",
    `<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M6 17L9.5 11L13 17M12 15.5L14.8 12L18 17"/><circle cx="16.5" cy="8.5" r="1.1" ${F}/>`,
  ],
  thorn: [
    "U",
    `<path d="M12 4L21 19.5H3Z"/><path d="M12 10V14"/><circle cx="12" cy="16.8" r="0.8" ${F}/>`,
  ],
  sprout: [
    "U",
    '<path d="M12 21V11"/><path d="M12 13C12 9 9 7.5 5.5 8C5.5 11.5 8 13.5 12 13Z"/><path d="M12 11C12 7 14.5 4.5 18.5 4.5C18.5 8.5 16 11 12 11Z"/><path d="M8 21H16"/>',
  ],
  key: [
    "U",
    '<circle cx="8" cy="15" r="4"/><path d="M11 12L20 3M17 6L19.5 8.5M14.5 8.5L16.5 10.5"/>',
  ],
  keys: [
    "U",
    '<rect x="2.5" y="6" width="19" height="12" rx="3"/><path d="M6.5 10H7M10 10H10.5M13.5 10H14M17 10H17.5M8 14.5H16"/>',
  ],
  phone: ["U", '<rect x="7" y="2.5" width="10" height="19" rx="3"/><path d="M11 18.5H13"/>'],
  reach: [
    "U",
    '<path d="M2.5 19.5V14.5L5.5 12L8.5 14.5V19.5Z"/><path d="M15.5 19.5V14.5L18.5 12L21.5 14.5V19.5Z"/><path d="M10 17.5H14" stroke-dasharray="0.1 2.4"/>',
  ],
  link: [
    "U",
    '<path d="M10 14L14 10"/><path d="M8.5 11L6.5 13A3.2 3.2 0 0 0 11 17.5L13 15.5M15.5 13L17.5 11A3.2 3.2 0 0 0 13 6.5L11 8.5"/>',
  ],
  expand: ["U", '<path d="M4.5 9.5V4.5H9.5M19.5 14.5V19.5H14.5M4.5 4.5L10 10M19.5 19.5L14 14"/>'],
  sift: ["U", '<path d="M4 5.5H20L14 12.5V19L10 17V12.5Z"/>'],
  grip: [
    "U",
    `<circle cx="9" cy="6" r="1" ${F}/><circle cx="15" cy="6" r="1" ${F}/><circle cx="9" cy="12" r="1" ${F}/><circle cx="15" cy="12" r="1" ${F}/><circle cx="9" cy="18" r="1" ${F}/><circle cx="15" cy="18" r="1" ${F}/>`,
  ],
  sundial: ["U", '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12L15 14"/>'],
  cauldron: [
    "U",
    '<path d="M4.5 10H19.5"/><path d="M5.5 10C5.5 16 8 19 12 19S18.5 16 18.5 10"/><path d="M8 19L7 21M16 19L17 21"/><path d="M10 7C10 6 11 6 11 5M14 7C14 6 15 6 15 5"/>',
  ],
  pulse: ["U", '<path d="M3 12H7L9.5 6L13.5 18L16 12H21"/>'],
  door: [
    "U",
    `<path d="M6 21V5.5A2.5 2.5 0 0 1 8.5 3H15.5A2.5 2.5 0 0 1 18 5.5V21M4 21H20"/><circle cx="14.5" cy="12.5" r="0.8" ${F}/>`,
  ],
  frame: [
    "U",
    '<path d="M4 8.5V6A2 2 0 0 1 6 4H8.5M15.5 4H18A2 2 0 0 1 20 6V8.5M20 15.5V18A2 2 0 0 1 18 20H15.5M8.5 20H6A2 2 0 0 1 4 18V15.5"/><circle cx="12" cy="12" r="3"/>',
  ],
  speech: [
    "U",
    '<path d="M5.5 4.5H18.5A2.5 2.5 0 0 1 21 7V14.5A2.5 2.5 0 0 1 18.5 17H10L5.5 20.5V17A2.5 2.5 0 0 1 3 14.5V7A2.5 2.5 0 0 1 5.5 4.5Z"/>',
  ],
  book: [
    "U",
    '<path d="M5 19.5V5.5A2.5 2.5 0 0 1 7.5 3H19V17H7.5A2.5 2.5 0 0 0 5 19.5A1.5 1.5 0 0 0 6.5 21H19"/>',
  ],
  refresh: ["U", '<path d="M19.5 12A7.5 7.5 0 1 1 17 6.4M19.5 4V8H15.5"/>'],
  undo: ["U", '<path d="M9 5L4.5 9.5L9 14"/><path d="M4.5 9.5H14A5.5 5.5 0 0 1 14 20.5H10"/>'],
};

const ico = (name, cls = "ico", label) => {
  const d = ICONS[name];
  if (!d) return "";
  const a = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ${a}>${d[1]}</svg>`;
};

// Symbols for the wood keep one line weight whatever their size, as Woodland's board does.
const woodDefs = () =>
  "<defs>" +
  Object.entries(ICONS)
    .map(
      ([n, d]) =>
        `<symbol id="w-${n}" viewBox="0 0 24 24" overflow="visible">${d[1].replace(/<(path|circle|ellipse|rect)/g, '<$1 vector-effect="non-scaling-stroke"')}</symbol>`,
    )
    .join("") +
  "</defs>";

const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const G = { far: "#3a3937", dim: "#55534f", mid: "#8a8880", bone: "#ecebe6", lantern: "#e0a242" };
const use = (n, x, y, s, c, extra = "") =>
  `<use href="#w-${n}" x="${(x - s / 2).toFixed(1)}" y="${(y - s / 2).toFixed(1)}" width="${s}" height="${s}" style="color:${c}" ${extra}/>`;

// Grows an Icon-only wood into an svg, leaving a clearing at (cx, cy).
function growWood(svg, seed, opt = {}) {
  const W = svg.clientWidth || 1200,
    H = svg.clientHeight || 600,
    r = seeded(seed);
  const cx = W * (opt.cx ?? 0.5),
    cy = H * (opt.cy ?? 0.5),
    clear = opt.clear ?? Math.min(W, H) * 0.34;
  const out = [],
    placed = [];
  const free = (x, y, d) =>
    Math.hypot((x - cx) * 0.8, y - cy) > clear &&
    placed.every(([px, py, pd]) => Math.hypot(px - x, py - y) > (pd + d) / 2);
  const scatter = (n, kind, size, colour, tries = 40) => {
    for (let i = 0; i < n; i++)
      for (let t = 0; t < tries; t++) {
        const x = r() * W,
          y = r() * H,
          s = size * (0.85 + r() * 0.4);
        if (free(x, y, s)) {
          placed.push([x, y, s]);
          out.push(use(kind, x, y, Math.round(s), colour));
          break;
        }
      }
  };
  const area = (W * H) / 1e5;
  // A creek, dashed, and paths, dotted, drawn first so everything stands on them.
  const creekX = W * (0.12 + r() * 0.1);
  out.push(
    `<path d="M${creekX} -10 C ${creekX + 60} ${H * 0.3}, ${creekX - 50} ${H * 0.6}, ${creekX + 30} ${H + 10}" fill="none" stroke="${G.mid}" stroke-width="1.5" stroke-dasharray="7 9" stroke-linecap="round" opacity=".7"/>`,
  );
  const houses = opt.houses ?? [
    ["longhouse", 0.78, 0.3],
    ["watchtower", 0.22, 0.74],
    ["turf-house", 0.84, 0.78],
  ];
  for (const [n, hx, hy] of houses) {
    const x = W * hx,
      y = H * hy;
    out.push(
      `<path d="M${cx} ${cy} Q ${(cx + x) / 2 + (r() - 0.5) * 160} ${(cy + y) / 2 + (r() - 0.5) * 120} ${x} ${y}" fill="none" stroke="${G.mid}" stroke-width="2" stroke-dasharray="0.1 9" stroke-linecap="round"/>`,
    );
    placed.push([x, y, 70]);
    out.push(use(n, x, y, 40, G.bone));
  }
  out.push(
    `<path d="M-10 ${H * 0.38} Q ${W * 0.2} ${H * 0.5} ${cx} ${cy}" fill="none" stroke="${G.mid}" stroke-width="2" stroke-dasharray="0.1 9" stroke-linecap="round"/>`,
  );
  // Features in bone, then the old trees in mid grey, then the firs and mounds dim.
  scatter(1, "web", 44, G.bone);
  scatter(1, "pool", 64, G.bone);
  scatter(Math.round(area * 0.5), "sycamore", 40, G.bone);
  scatter(Math.round(area * 0.6), "oldtree", 50, G.mid);
  scatter(Math.round(area * 0.8), "mushroom", 18, G.mid);
  scatter(Math.round(area * 0.4), "mist", 40, G.dim);
  scatter(Math.round(area * 0.6), "mound", 46, G.dim);
  scatter(Math.round(area * 4.5), "fir", 40, G.dim);
  scatter(Math.round(area * 2.4), "fir", 30, G.far);
  scatter(2, "eyes", 22, G.bone);
  scatter(2, "spiderling", 22, G.mid);
  lineAttrs(svg);
  svg.innerHTML = woodDefs() + out.join("");
}
function lineAttrs(svg) {
  for (const [k, v] of [
    ["fill", "none"],
    ["stroke", "currentColor"],
    ["stroke-width", "1.5"],
    ["stroke-linecap", "round"],
    ["stroke-linejoin", "round"],
  ])
    svg.setAttribute(k, v);
}

// Small scenes, each a 500 by 300 picture of one moment in the interface.
const SCENES = {
  clearing: (s) => [
    use("fir", 70, 90, 46, G.dim),
    use("fir", 120, 230, 40, G.dim),
    use("fir", 420, 70, 44, G.dim),
    use("fir", 450, 220, 46, G.dim),
    use("oldtree", 360, 240, 52, G.mid),
    use("mound", 150, 150, 44, G.far),
    use("mushroom", 330, 90, 18, G.mid),
    use("plus", 250, 150, 30, G.dim),
  ],
  bare: (s) => [
    use("fir", 60, 70, 40, G.far),
    use("fir", 110, 120, 44, G.dim),
    use("fir", 400, 90, 46, G.dim),
    use("fir", 440, 200, 40, G.far),
    use("sycamore", 190, 220, 44, G.bone),
    use("pool", 330, 210, 64, G.mid),
    use("mist", 260, 90, 40, G.dim),
    `<circle cx="250" cy="150" r="26" fill="none" stroke="${G.dim}" stroke-width="1.5" stroke-dasharray="0.1 6" stroke-linecap="round"/>`,
    use("plus", 250, 150, 24, G.bone),
  ],
  reach: (s) => [
    `<path d="M120 190 Q 250 120 380 190" fill="none" stroke="${G.mid}" stroke-width="2" stroke-dasharray="0.1 9" stroke-linecap="round"/>`,
    use("longhouse", 110, 190, 46, G.bone),
    use("watchtower", 390, 182, 46, G.bone),
    use("spiderling", 250, 134, 22, G.bone),
    use("fir", 60, 90, 40, G.dim),
    use("fir", 450, 80, 40, G.dim),
    use("mound", 250, 250, 40, G.far),
  ],
  hanging: (s) => [
    `<path d="M250 0 V 128" stroke="${G.mid}" stroke-width="1.5"/>`,
    use("spiderling", 250, 140, 34, G.bone),
    use("fir", 90, 200, 46, G.dim),
    use("fir", 410, 210, 46, G.dim),
    use("oldtree", 150, 110, 46, G.far),
  ],
  fallen: (s) => [
    use("log", 250, 170, 54, G.mid),
    use("dust", 250, 205, 28, G.bone),
    use("fir", 90, 120, 44, G.dim),
    use("fir", 410, 110, 44, G.dim),
    use("mushroom", 330, 210, 18, G.mid),
  ],
  lost: (s) => [
    `<path d="M40 250 Q 150 240 220 170" fill="none" stroke="${G.mid}" stroke-width="2" stroke-dasharray="0.1 9" stroke-linecap="round"/>`,
    use("mist", 260, 140, 60, G.mid),
    use("mist", 330, 110, 46, G.dim),
    use("fir", 420, 220, 44, G.dim),
    use("fir", 90, 110, 40, G.far),
  ],
  away: (s) => [
    `<g opacity=".38">${use("turf-house", 250, 160, 50, G.bone)}${use("spider", 310, 190, 22, G.bone)}</g>`,
    use("fir", 110, 140, 44, G.dim),
    use("fir", 400, 120, 44, G.dim),
    use("mound", 180, 240, 40, G.far),
  ],
  waiting: (s) => [
    use("mead-hall", 230, 170, 50, G.bone),
    `<g class="breathe">${use("eyes", 300, 176, 30, G.bone)}</g>`,
    use("fir", 90, 120, 44, G.dim),
    use("fir", 410, 230, 44, G.dim),
  ],
  archive: (s) => [
    use("log", 200, 180, 52, G.mid),
    use("log", 290, 196, 44, G.dim),
    use("mushroom", 250, 160, 16, G.mid),
    use("fir", 90, 120, 40, G.far),
    use("fir", 420, 110, 40, G.far),
  ],
};
function drawScene(svg) {
  svg.setAttribute("viewBox", "0 0 500 300");
  lineAttrs(svg);
  svg.innerHTML =
    woodDefs() +
    `<g transform="translate(250 150) scale(1.2) translate(-250 -150)">${SCENES[svg.dataset.scene]().join("")}</g>`;
}
