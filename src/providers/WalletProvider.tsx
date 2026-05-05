import React, {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { Alert } from 'react-native';
import Constants from 'expo-constants';
import { PublicKey } from '@solana/web3.js';
import type { Web3MobileWallet } from '@solana-mobile/mobile-wallet-adapter-protocol-web3js';

/** MWA native TurboModule is not in Expo Go — errors often mention linking or the module name. */
function isNativeWalletAdapterMissing(err: unknown): boolean {
  const message =
    err instanceof Error
      ? `${err.message} ${(err as Error & { code?: string }).code ?? ''}`
      : String(err);
  const m = message.toLowerCase();
  return (
    m.includes('solanamobilewalletadapter') ||
    m.includes('solana wallet') ||
    m.includes('wallet adapter') ||
    m.includes("doesn't seem to be linked") ||
    m.includes('does not seem to be linked') ||
    m.includes('turbomoduleregistry') ||
    m.includes('native module') ||
    m.includes('could not be found') ||
    m.includes('can not be found') ||
    m.includes('cannot be found')
  );
}

interface WalletContextValue {
  publicKey: PublicKey | null;
  walletAddress: string | null;
  connected: boolean;
  connecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

const APP_IDENTITY = {
  name: 'Veil',
  uri: 'https://veil.pay',
  icon: 'favicon.ico',
} as const;
const isExpoGo = Constants.executionEnvironment === 'storeClient';

export function VeilWalletProvider({ children }: { children: ReactNode }) {
  const [publicKey, setPublicKey] = useState<PublicKey | null>(null);
  const [connecting, setConnecting] = useState(false);

  const connect = useCallback(async () => {
    if (connecting) return;
    if (isExpoGo) {
      Alert.alert(
        'Wallet connect needs a development build',
        'You are running in Expo Go. Solana Mobile Wallet Adapter requires native modules, so it will not connect in Expo Go.\n\n' +
          'Use Android development build commands:\n' +
          '1) npx expo prebuild\n' +
          '2) npx expo run:android\n\n' +
          'Then install Phantom or Solflare on the same Android device.',
        [{ text: 'OK' }]
      );
      return;
    }

    setConnecting(true);
    try {
      // Lazy import so Expo Go (no native MWA) can still boot; connect() then shows a clear alert.
      const { transact } = await import(
        '@solana-mobile/mobile-wallet-adapter-protocol-web3js'
      );
      await transact(async (wallet: Web3MobileWallet) => {
        const authResult = await wallet.authorize({
          cluster: 'mainnet-beta',
          identity: APP_IDENTITY,
        });
        const account = authResult.accounts[0];
        if (account) {
          // MWA returns address as base64-encoded bytes
          const pubkeyBytes = Buffer.from(account.address, 'base64');
          setPublicKey(new PublicKey(pubkeyBytes));
        }
      });
    } catch (err: unknown) {
      if (isNativeWalletAdapterMissing(err)) {
        Alert.alert(
          'Wallet adapter not available',
          'Solana Mobile Wallet Adapter uses native code that is not included in Expo Go.\n\n' +
            'Use a development build on Android:\n' +
            '• npx expo prebuild\n' +
            '• npx expo run:android\n\n' +
            'Then install Phantom or Solflare on the device.',
          [{ text: 'OK' }]
        );
        return;
      }

      const message =
        err instanceof Error ? err.message : 'Unknown error';
      // "No MWA wallet found" is the typical error when no compatible wallet is installed
      if (
        message.includes('No MWA') ||
        message.includes('no wallet') ||
        message.includes('UNRESOLVED_INTENT')
      ) {
        Alert.alert(
          'No Wallet Found',
          'Install Phantom or Solflare from the app store to connect your Solana wallet.',
          [{ text: 'OK' }]
        );
      }
      // All other errors (user rejection, etc.) are silently ignored
    } finally {
      setConnecting(false);
    }
  }, [connecting]);

  const disconnect = useCallback(() => {
    setPublicKey(null);
  }, []);

  return (
    <WalletContext.Provider
      value={{
        publicKey,
        walletAddress: publicKey?.toBase58() ?? null,
        connected: publicKey !== null,
        connecting,
        connect,
        disconnect,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useVeilWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error('useVeilWallet must be used within VeilWalletProvider');
  }
  return ctx;
}
