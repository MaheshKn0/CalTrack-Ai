/**
 * CalTrack AI logo geometry and colours (from the brand design). Single source for
 * the in-app logo (react-native-svg) and the generated launcher/splash PNGs
 * (scripts/generate-icons.mjs). Keep this file free of imports.
 */
export const BRAND_COLORS = {
  ink: '#07140F',
  tileHighlight: '#1F4A3A',
  green: '#14B86A',
  lime: '#C6F432',
  wordmarkAccent: '#0B7A46',
  flameRed: '#E8240C',
  flameOrange: '#FF5A12',
  flameAmber: '#FF9A1A',
  flameMiddle: '#FF9D14',
  glow: '#FF8A1F',
} as const;

/** All coordinates use a 200 × 200 view box. */
export const MARK = {
  viewBox: 200,
  /** Open progress ring, gap on the right. */
  ring: 'M158 58 A72 72 0 1 0 158 142',
  ringWidth: 24,
  glow: { cx: 100, cy: 112, r: 50 },
  flameTransform: { translate: [100, 100], scale: 0.72, origin: [-101, -99] },
  flameOuter:
    'M106 46C102 66 122 74 128 86C131 80 131 74 129 69C141 84 144 103 138 122C132 142 118 151 100 151C78 151 63 136 63 116C63 100 72 90 80 80C80 90 83 96 89 99C84 76 92 58 106 46Z',
  flameMiddle:
    'M102 76C104 92 124 101 123 122C122 139 112 148 100 148C87 148 77 139 77 124C77 112 84 105 90 98C91 108 95 112 99 113C95 100 96 87 102 76Z',
  flameCore:
    'M101 104C105 117 116 122 115 133C114 142 108 147 100 147C92 147 86 142 86 133C86 122 97 117 101 104Z',
  sparks: [
    { cx: 80, cy: 62, r: 2.5, fill: '#FFB52E' },
    { cx: 126, cy: 54, r: 2, fill: '#FF7A1A' },
    { cx: 88, cy: 48, r: 1.5, fill: '#FFD45A' },
  ],
  /** Single-colour version (Android themed icons). */
  monoFlame:
    'M104 52 C108 76 138 87 136 116 C135 137 119 150 100 150 C80 150 65 136 65 117 C65 101 73 91 83 83 C83 94 88 100 95 102 C89 82 94 66 104 52Z',
  monoCore:
    'M101 108 C106 118 117 122 116 133 C115 142 109 146 101 146 C92 146 86 141 86 133 C86 123 96 119 101 108Z',
} as const;

/** Mark size relative to the dark app tile, and the tile corner radius (400 px tile, 90 px radius). */
export const TILE = { markScale: 0.76, cornerRadius: 0.225 } as const;
