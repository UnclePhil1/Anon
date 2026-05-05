export const darkTokens = {
  bg: '#0a0a0a',
  surface: '#111111',
  card: '#0f0f0f',
  inputBg: '#0d0d0d',
  hover: '#161616',
  badgeBg: '#1a1a1a',
  text: '#f0f0ee',
  text2: '#888884',
  text3: '#555552',
  border: '#222220',
  borderStrong: '#333330',
  accent: '#f79e07',
  accentDark: '#c97e00',
  nearBlack: '#0a0a0a',
} as const;

export const lightTokens = {
  bg: '#f8f8f6',
  surface: '#ffffff',
  card: '#f4f4f2',
  inputBg: '#ffffff',
  hover: '#ececea',
  badgeBg: '#e8e8e6',
  text: '#0a0a0a',
  text2: '#666662',
  text3: '#999994',
  border: '#dededd',
  borderStrong: '#c8c8c6',
  accent: '#f79e07',
  accentDark: '#c97e00',
  nearBlack: '#0a0a0a',
} as const;

export type ThemeTokens = { readonly [K in keyof typeof darkTokens]: string };

export const FONTS = {
  heading: 'BebasNeue',
  body: 'System',
  mono: 'JetBrainsMono',
  monoBold: 'JetBrainsMono-Bold',
} as const;
