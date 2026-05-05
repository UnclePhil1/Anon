// ─── Polyfills ─────────────────────────────────────────────────────────────
// Must be first — provides crypto.getRandomValues() for @solana/web3.js
import 'react-native-get-random-values';

// Buffer polyfill required by @solana/web3.js
import { Buffer } from 'buffer';
global.Buffer = Buffer;

// TextEncoder / TextDecoder polyfill for @solana/web3.js
import { TextEncoder, TextDecoder } from 'text-encoding';
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
// ───────────────────────────────────────────────────────────────────────────

import 'expo-router/entry';
