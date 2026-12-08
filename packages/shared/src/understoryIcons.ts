// The design book's line icons (docs/design-book/icons.js), copied unchanged as icon nodes,
// and the Lucide icons each one replaces. Drawn on a 24 grid with a 1.5 line, round ends, in currentColor.
export type UnderstoryIconNode = ReadonlyArray<
  readonly [tag: "path" | "circle" | "ellipse" | "rect", attrs: Readonly<Record<string, string>>]
>;

export const UNDERSTORY_ICONS = {
  attach: [
    [
      "path",
      { d: "M16.5 7.5L9 15A2 2 0 0 0 12 18L19 11A4 4 0 0 0 13.5 5.5L6.5 12.5A6 6 0 0 0 15 21" },
    ],
  ],
  back: [["path", { d: "M14.5 6L8.5 12L14.5 18" }]],
  bell: [
    ["path", { d: "M6.5 16.5V11A5.5 5.5 0 0 1 17.5 11V16.5L19 18H5Z" }],
    ["path", { d: "M10 20.5A2 2 0 0 0 14 20.5" }],
  ],
  book: [
    [
      "path",
      {
        d: "M5 19.5V5.5A2.5 2.5 0 0 1 7.5 3H19V17H7.5A2.5 2.5 0 0 0 5 19.5A1.5 1.5 0 0 0 6.5 21H19",
      },
    ],
  ],
  cauldron: [
    ["path", { d: "M4.5 10H19.5" }],
    ["path", { d: "M5.5 10C5.5 16 8 19 12 19S18.5 16 18.5 10" }],
    ["path", { d: "M8 19L7 21M16 19L17 21" }],
    ["path", { d: "M10 7C10 6 11 6 11 5M14 7C14 6 15 6 15 5" }],
  ],
  check: [["path", { d: "M5 12.5L10 17.5L19 7" }]],
  commit: [
    ["circle", { cx: "12", cy: "12", r: "3.5" }],
    ["path", { d: "M3 12H8.5M15.5 12H21" }],
  ],
  copy: [
    ["rect", { x: "8.5", y: "8.5", width: "11", height: "12", rx: "2.5" }],
    [
      "path",
      { d: "M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H7A2.5 2.5 0 0 0 4.5 6V13A2.5 2.5 0 0 0 7 15.5H8.5" },
    ],
  ],
  diff: [
    ["rect", { x: "4", y: "3.5", width: "16", height: "17", rx: "3" }],
    ["path", { d: "M12 7V13M9 10H15M9 16.5H15" }],
  ],
  door: [
    ["path", { d: "M6 21V5.5A2.5 2.5 0 0 1 8.5 3H15.5A2.5 2.5 0 0 1 18 5.5V21M4 21H20" }],
    ["circle", { cx: "14.5", cy: "12.5", r: "0.8", fill: "currentColor", stroke: "none" }],
  ],
  down: [["path", { d: "M6.5 9.5L12 15L17.5 9.5" }]],
  dust: [
    ["path", { d: "M9 18c-2 0-3-.5-4-2M15 18c2 0 3-.5 4-2" }],
    [
      "path",
      {
        d: "M7.5 12.5c-1.5 0-2.5-.5-3.5-1.5M16.5 12.5c1.5 0 2.5-.5 3.5-1.5",
        strokeDasharray: "0.1 3",
      },
    ],
    ["circle", { cx: "12", cy: "18.5", r: "0.9", fill: "currentColor", stroke: "none" }],
  ],
  expand: [["path", { d: "M4.5 9.5V4.5H9.5M19.5 14.5V19.5H14.5M4.5 4.5L10 10M19.5 19.5L14 14" }]],
  eyes: [
    ["circle", { cx: "9.8", cy: "12", r: "1", fill: "currentColor", stroke: "none" }],
    ["circle", { cx: "14.2", cy: "12", r: "1", fill: "currentColor", stroke: "none" }],
  ],
  folder: [
    [
      "path",
      {
        d: "M3 7.5A2.5 2.5 0 0 1 5.5 5H10L12 7.5H18.5A2.5 2.5 0 0 1 21 10V17.5A2.5 2.5 0 0 1 18.5 20H5.5A2.5 2.5 0 0 1 3 17.5Z",
      },
    ],
  ],
  forward: [["path", { d: "M9.5 6L15.5 12L9.5 18" }]],
  frame: [
    [
      "path",
      {
        d: "M4 8.5V6A2 2 0 0 1 6 4H8.5M15.5 4H18A2 2 0 0 1 20 6V8.5M20 15.5V18A2 2 0 0 1 18 20H15.5M8.5 20H6A2 2 0 0 1 4 18V15.5",
      },
    ],
    ["circle", { cx: "12", cy: "12", r: "3" }],
  ],
  gear: [
    [
      "path",
      {
        d: "M18.82 13.57L21.51 13.34L21.51 10.66L18.82 10.43L17.94 8.29L19.67 6.22L17.78 4.33L15.71 6.06L13.57 5.18L13.34 2.49L10.66 2.49L10.43 5.18L8.29 6.06L6.22 4.33L4.33 6.22L6.06 8.29L5.18 10.43L2.49 10.66L2.49 13.34L5.18 13.57L6.06 15.71L4.33 17.78L6.22 19.67L8.29 17.94L10.43 18.82L10.66 21.51L13.34 21.51L13.57 18.82L15.71 17.94L17.78 19.67L19.67 17.78L17.94 15.71Z",
      },
    ],
    ["circle", { cx: "12", cy: "12", r: "3.2" }],
  ],
  globe: [
    ["circle", { cx: "12", cy: "12", r: "8.5" }],
    ["path", { d: "M3.5 12H20.5M12 3.5C9 7 9 17 12 20.5M12 3.5C15 7 15 17 12 20.5" }],
  ],
  grip: [
    ["circle", { cx: "9", cy: "6", r: "1", fill: "currentColor", stroke: "none" }],
    ["circle", { cx: "15", cy: "6", r: "1", fill: "currentColor", stroke: "none" }],
    ["circle", { cx: "9", cy: "12", r: "1", fill: "currentColor", stroke: "none" }],
    ["circle", { cx: "15", cy: "12", r: "1", fill: "currentColor", stroke: "none" }],
    ["circle", { cx: "9", cy: "18", r: "1", fill: "currentColor", stroke: "none" }],
    ["circle", { cx: "15", cy: "18", r: "1", fill: "currentColor", stroke: "none" }],
  ],
  hammer: [
    ["path", { d: "M13 9.5L5 17.5A1.8 1.8 0 0 0 7.5 20L15.5 12" }],
    ["path", { d: "M11.5 6L15 2.5L21.5 9L18 12.5Z" }],
  ],
  image: [
    ["rect", { x: "3", y: "4.5", width: "18", height: "15", rx: "3" }],
    ["path", { d: "M6 17L9.5 11L13 17M12 15.5L14.8 12L18 17" }],
    ["circle", { cx: "16.5", cy: "8.5", r: "1.1", fill: "currentColor", stroke: "none" }],
  ],
  key: [
    ["circle", { cx: "8", cy: "15", r: "4" }],
    ["path", { d: "M11 12L20 3M17 6L19.5 8.5M14.5 8.5L16.5 10.5" }],
  ],
  keys: [
    ["rect", { x: "2.5", y: "6", width: "19", height: "12", rx: "3" }],
    ["path", { d: "M6.5 10H7M10 10H10.5M13.5 10H14M17 10H17.5M8 14.5H16" }],
  ],
  lantern: [
    ["circle", { cx: "12", cy: "3.6", r: "1.1" }],
    ["path", { d: "M8.5 7H15.5" }],
    ["rect", { x: "8", y: "7", width: "8", height: "11", rx: "2.5" }],
    ["path", { d: "M12 10.5c-1.2 1.5-1.2 3 0 4c1.2-1 1.2-2.5 0-4z" }],
    ["path", { d: "M9.5 20.5H14.5" }],
  ],
  link: [
    ["path", { d: "M10 14L14 10" }],
    [
      "path",
      {
        d: "M8.5 11L6.5 13A3.2 3.2 0 0 0 11 17.5L13 15.5M15.5 13L17.5 11A3.2 3.2 0 0 0 13 6.5L11 8.5",
      },
    ],
  ],
  log: [
    ["path", { d: "M5.5 9.5H18A1.6 3 0 0 1 18 15.5H5.5" }],
    ["ellipse", { cx: "5.5", cy: "12.5", rx: "1.6", ry: "3" }],
    ["path", { d: "M12 9.5L13 7" }],
  ],
  merge: [
    ["circle", { cx: "6", cy: "5", r: "2" }],
    ["circle", { cx: "6", cy: "19", r: "2" }],
    ["circle", { cx: "18", cy: "19", r: "2" }],
    ["path", { d: "M6 7V17M18 17V10C18 7.5 16.5 6 14 6H11M13 4L11 6L13 8" }],
  ],
  mic: [
    ["rect", { x: "9", y: "3", width: "6", height: "11", rx: "3" }],
    ["path", { d: "M5.5 11A6.5 6.5 0 0 0 18.5 11M12 17.5V21" }],
  ],
  mist: [["path", { d: "M3 9q2-1.5 4 0t4 0t4 0M8 13q2-1.5 4 0t4 0t4 0M4 17q2-1.5 4 0t4 0t4 0" }]],
  moon: [["path", { d: "M19 14.5A7.5 7.5 0 1 1 9.5 5A6 6 0 0 0 19 14.5Z" }]],
  more: [
    ["circle", { cx: "6", cy: "12", r: "1.1", fill: "currentColor", stroke: "none" }],
    ["circle", { cx: "12", cy: "12", r: "1.1", fill: "currentColor", stroke: "none" }],
    ["circle", { cx: "18", cy: "12", r: "1.1", fill: "currentColor", stroke: "none" }],
  ],
  mushroom: [
    ["path", { d: "M6 12A6 5 0 0 1 18 12Z" }],
    ["path", { d: "M10.5 12V17A1.5 1.5 0 0 0 13.5 17V12" }],
  ],
  out: [
    ["path", { d: "M13 4.5H19.5V11M19.5 4.5L11 13" }],
    [
      "path",
      {
        d: "M17 14.5V17.5A2.5 2.5 0 0 1 14.5 20H6.5A2.5 2.5 0 0 1 4 17.5V9.5A2.5 2.5 0 0 1 6.5 7H9.5",
      },
    ],
  ],
  page: [
    [
      "path",
      { d: "M14 3.5H8A2.5 2.5 0 0 0 5.5 6V18A2.5 2.5 0 0 0 8 20.5H16A2.5 2.5 0 0 0 18.5 18V8Z" },
    ],
    ["path", { d: "M14 3.5V8H18.5M9 12.5H15M9 16H13" }],
  ],
  phone: [
    ["rect", { x: "7", y: "2.5", width: "10", height: "19", rx: "3" }],
    ["path", { d: "M11 18.5H13" }],
  ],
  pin: [
    ["path", { d: "M12 21V14.5" }],
    ["path", { d: "M7.5 14.5H16.5L15 9.5L16.5 4H7.5L9 9.5Z" }],
  ],
  plan: [
    ["path", { d: "M4 19C8 19 8 12 12 12S16 5 20 5", strokeDasharray: "0.1 3.2" }],
    ["circle", { cx: "4", cy: "19", r: "1.6" }],
    ["circle", { cx: "20", cy: "5", r: "1.6", fill: "currentColor", stroke: "none" }],
  ],
  plus: [["path", { d: "M12 5V19M5 12H19" }]],
  pull: [
    ["path", { d: "M12 3V13M8 9L12 13L16 9" }],
    ["path", { d: "M4 20.5A8 5 0 0 1 20 20.5Z" }],
  ],
  pulse: [["path", { d: "M3 12H7L9.5 6L13.5 18L16 12H21" }]],
  push: [
    ["path", { d: "M12 14V3.5M8 7.5L12 3.5L16 7.5" }],
    ["path", { d: "M4 20.5A8 5 0 0 1 20 20.5Z" }],
  ],
  quill: [
    ["path", { d: "M4.5 20.5C7 13 11 7.5 19.5 3.5C18.5 10 14.5 14.5 8.5 15.5" }],
    ["path", { d: "M9.5 12.5H13.5" }],
  ],
  reach: [
    ["path", { d: "M2.5 19.5V14.5L5.5 12L8.5 14.5V19.5Z" }],
    ["path", { d: "M15.5 19.5V14.5L18.5 12L21.5 14.5V19.5Z" }],
    ["path", { d: "M10 17.5H14", strokeDasharray: "0.1 2.4" }],
  ],
  refresh: [["path", { d: "M19.5 12A7.5 7.5 0 1 1 17 6.4M19.5 4V8H15.5" }]],
  rings: [
    ["ellipse", { cx: "12", cy: "8.5", rx: "8", ry: "4" }],
    ["ellipse", { cx: "12", cy: "8.5", rx: "4.5", ry: "2" }],
    ["path", { d: "M4 8.5V15.5C4 17.7 7.6 19.5 12 19.5S20 17.7 20 15.5V8.5" }],
    ["path", { d: "M11.6 8.5H12.4" }],
  ],
  run: [["path", { d: "M5 7L10 12L5 17M12 17.5H19" }]],
  search: [
    ["circle", { cx: "10.5", cy: "10.5", r: "6" }],
    ["path", { d: "M15 15L20.5 20.5" }],
  ],
  send: [["path", { d: "M12 19V5M6.5 10.5L12 5L17.5 10.5" }]],
  sidebar: [
    ["rect", { x: "3.5", y: "5", width: "17", height: "14", rx: "3" }],
    ["path", { d: "M9 5V19" }],
  ],
  sift: [["path", { d: "M4 5.5H20L14 12.5V19L10 17V12.5Z" }]],
  smoke: [
    ["path", { d: "M9 21V17H15V21" }],
    ["path", { d: "M12 14c-2-1.5 2-3 0-4.5s2-3 0-4.5" }],
  ],
  speak: [
    ["path", { d: "M4 9.5H7.5L12 5.5V18.5L7.5 14.5H4Z" }],
    ["path", { d: "M15.5 9q1.5 3 0 6M18.5 7q3 5 0 10" }],
  ],
  speech: [
    [
      "path",
      {
        d: "M5.5 4.5H18.5A2.5 2.5 0 0 1 21 7V14.5A2.5 2.5 0 0 1 18.5 17H10L5.5 20.5V17A2.5 2.5 0 0 1 3 14.5V7A2.5 2.5 0 0 1 5.5 4.5Z",
      },
    ],
  ],
  spiderling: [
    ["path", { d: "M12 2V9" }],
    ["circle", { cx: "12", cy: "12", r: "3" }],
    [
      "path",
      {
        d: "M9.3 10.5L6 8M9 12H5.5M9.3 13.5L6 16M10.5 14.6L9 18M14.7 10.5L18 8M15 12H18.5M14.7 13.5L18 16M13.5 14.6L15 18",
      },
    ],
    ["circle", { cx: "11", cy: "11.6", r: "0.6", fill: "currentColor", stroke: "none" }],
    ["circle", { cx: "13", cy: "11.6", r: "0.6", fill: "currentColor", stroke: "none" }],
  ],
  sprout: [
    ["path", { d: "M12 21V11" }],
    ["path", { d: "M12 13C12 9 9 7.5 5.5 8C5.5 11.5 8 13.5 12 13Z" }],
    ["path", { d: "M12 11C12 7 14.5 4.5 18.5 4.5C18.5 8.5 16 11 12 11Z" }],
    ["path", { d: "M8 21H16" }],
  ],
  stop: [["rect", { x: "6.5", y: "6.5", width: "11", height: "11", rx: "2.5" }]],
  storehouse: [
    ["path", { d: "M3 8.5L12 3.5L21 8.5z" }],
    ["path", { d: "M4.5 8.5V13H19.5V8.5" }],
    ["path", { d: "M7.5 13V18H16.5V13" }],
    ["path", { d: "M8.5 18V21M15.5 18V21" }],
    ["path", { d: "M11 18V15.5H13V18" }],
  ],
  strike: [
    ["path", { d: "M4 12H20" }],
    ["path", { d: "M8 7.5H16M8 16.5H16", strokeDasharray: "0.1 4" }],
  ],
  sun: [
    ["circle", { cx: "12", cy: "12", r: "4" }],
    [
      "path",
      {
        d: "M12 3V5M12 19V21M3 12H5M19 12H21M5.6 5.6L7 7M17 17L18.4 18.4M5.6 18.4L7 17M17 7L18.4 5.6",
      },
    ],
  ],
  sundial: [
    ["circle", { cx: "12", cy: "12", r: "8.5" }],
    ["path", { d: "M12 7.5V12L15 14" }],
  ],
  sycamore: [
    ["path", { d: "M12 22V9M12 13.5L8 8.5L6 8M12 11L16 6.5L18 7M12 9L10.5 4M12 9L13.5 3.5" }],
  ],
  terminal: [
    ["rect", { x: "3", y: "4.5", width: "18", height: "15", rx: "3" }],
    ["path", { d: "M7 9.5L10 12L7 14.5M12.5 15H17" }],
  ],
  thorn: [
    ["path", { d: "M12 4L21 19.5H3Z" }],
    ["path", { d: "M12 10V14" }],
    ["circle", { cx: "12", cy: "16.8", r: "0.8", fill: "currentColor", stroke: "none" }],
  ],
  twig: [
    ["path", { d: "M7 21V3" }],
    ["path", { d: "M7 15C7 11 16.5 12.5 16.5 7.5" }],
    ["circle", { cx: "16.5", cy: "5.5", r: "2" }],
    ["path", { d: "M7 8.5L4.5 6.5" }],
  ],
  undo: [
    ["path", { d: "M9 5L4.5 9.5L9 14" }],
    ["path", { d: "M4.5 9.5H14A5.5 5.5 0 0 1 14 20.5H10" }],
  ],
  user: [
    [
      "path",
      {
        d: "M12 3C8 3 5.5 6.5 5.5 11C5.5 13 6 14.5 7 15.8L3.5 21H20.5L17 15.8C18 14.5 18.5 13 18.5 11C18.5 6.5 16 3 12 3z",
      },
    ],
    ["ellipse", { cx: "12", cy: "11", rx: "3.4", ry: "4.2" }],
    ["circle", { cx: "10.6", cy: "11.2", r: "0.7", fill: "currentColor", stroke: "none" }],
    ["circle", { cx: "13.4", cy: "11.2", r: "0.7", fill: "currentColor", stroke: "none" }],
  ],
  web: [
    ["path", { d: "M12 3V21M3 12H21M5.64 5.64L18.36 18.36M18.36 5.64L5.64 18.36" }],
    ["path", { d: "M12 4L17.66 6.34L20 12L17.66 17.66L12 20L6.34 17.66L4 12L6.34 6.34Z" }],
    ["path", { d: "M12 8L14.83 9.17L16 12L14.83 14.83L12 16L9.17 14.83L8 12L9.17 9.17Z" }],
  ],
  window: [
    ["rect", { x: "3", y: "4.5", width: "18", height: "15", rx: "3" }],
    ["path", { d: "M3 9H21" }],
    ["circle", { cx: "6", cy: "6.8", r: "0.6", fill: "currentColor", stroke: "none" }],
    ["circle", { cx: "8", cy: "6.8", r: "0.6", fill: "currentColor", stroke: "none" }],
  ],
  x: [["path", { d: "M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5" }]],
} as const satisfies Record<string, UnderstoryIconNode>;

export type UnderstoryIconName = keyof typeof UNDERSTORY_ICONS;

// Keyed by the Lucide component's display name; every export alias of that component is replaced.
export const UNDERSTORY_LUCIDE_REPLACEMENTS = {
  Activity: "pulse",
  AppWindow: "window",
  Archive: "log",
  ArrowLeft: "back",
  ArrowRight: "forward",
  ArrowUp: "send",
  AudioLines: "mic",
  Bell: "bell",
  BookOpen: "book",
  Bot: "spiderling",
  Brain: "mist",
  Camera: "frame",
  ChartNoAxesColumn: "rings",
  Check: "check",
  ChevronDown: "down",
  CircleAlert: "dust",
  CircleArrowUp: "sprout",
  CircleCheck: "check",
  CircleDot: "mushroom",
  CircleQuestionMark: "eyes",
  Clock: "sundial",
  CloudUpload: "push",
  Command: "lantern",
  Copy: "copy",
  Download: "pull",
  Ellipsis: "more",
  ExternalLink: "out",
  FileCode: "page",
  FileDiff: "diff",
  FileText: "page",
  FlaskConical: "cauldron",
  Folder: "folder",
  FolderOpen: "folder",
  Funnel: "sift",
  GitBranch: "twig",
  GitCommitHorizontal: "commit",
  GitCompare: "diff",
  GitFork: "sycamore",
  GitPullRequest: "merge",
  GitPullRequestArrow: "merge",
  Globe: "globe",
  GripVertical: "grip",
  HardDrive: "storehouse",
  Image: "image",
  KeyRound: "key",
  Keyboard: "keys",
  Link: "link",
  ListTodo: "plan",
  ListTree: "sycamore",
  Loader: "smoke",
  LoaderCircle: "smoke",
  Maximize2: "expand",
  MessageCircle: "speech",
  MessageCircleQuestionMark: "eyes",
  MessageSquare: "speech",
  Mic: "mic",
  Moon: "moon",
  Network: "reach",
  Palette: "moon",
  PanelBottom: "terminal",
  PanelLeft: "sidebar",
  PanelLeftClose: "sidebar",
  PanelLeftOpen: "sidebar",
  PanelRight: "sidebar",
  Paperclip: "attach",
  Pencil: "quill",
  Pin: "pin",
  Plus: "plus",
  RefreshCw: "refresh",
  RotateCcw: "undo",
  Scan: "frame",
  Search: "search",
  Settings: "gear",
  Settings2: "gear",
  Shield: "door",
  ShieldCheck: "door",
  ShieldOff: "door",
  SlidersHorizontal: "sift",
  Smartphone: "phone",
  Square: "stop",
  SquareDashedMousePointer: "frame",
  SquareMenu: "page",
  SquarePen: "plus",
  SquareTerminal: "terminal",
  Sun: "sun",
  Terminal: "run",
  Trash2: "strike",
  TriangleAlert: "thorn",
  Undo2: "undo",
  Upload: "push",
  User: "user",
  Volume2: "speak",
  Workflow: "web",
  Wrench: "hammer",
  X: "x",
} as const satisfies Record<string, UnderstoryIconName>;
