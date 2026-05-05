// @ts-check
const fs = require('fs');
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

const defaultResolveRequest = config.resolver.resolveRequest;

/** Absolute path to a dependency file (bypasses broken package "exports" checks). */
function depFile(...segments) {
  return path.join(__dirname, 'node_modules', ...segments);
}

const rpcWebsocketsBrowser = depFile(
  'rpc-websockets',
  'dist',
  'index.browser.cjs'
);

const nobleCryptoWeb = depFile('@noble', 'hashes', 'crypto.js');

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const forward = moduleName.split(path.sep).join('/');

  // Node `crypto` (e.g. @umbra-privacy/sdk → randomBytes): Metro cannot resolve Node builtins on native.
  if (
    moduleName === 'crypto' ||
    moduleName === 'node:crypto' ||
    forward === 'crypto' ||
    forward === 'node:crypto'
  ) {
    const cryptoEntry = require.resolve('react-native-quick-crypto');
    return { filePath: cryptoEntry, type: 'sourceFile' };
  }

  // rpc-websockets: exports only "browser" | "node"; Metro uses "android". Point at the browser bundle on disk.
  if (
    moduleName === 'rpc-websockets' ||
    /[/\\]node_modules[/\\]rpc-websockets$/.test(moduleName)
  ) {
    if (fs.existsSync(rpcWebsocketsBrowser)) {
      return { filePath: rpcWebsocketsBrowser, type: 'sourceFile' };
    }
  }

  // Deep import @noble/hashes/crypto.js — not in "exports"; use the published file next to package root.
  if (
    moduleName === '@noble/hashes/crypto.js' ||
    forward.includes('@noble/hashes/crypto.js')
  ) {
    if (fs.existsSync(nobleCryptoWeb)) {
      return { filePath: nobleCryptoWeb, type: 'sourceFile' };
    }
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
