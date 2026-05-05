import type { PrivateMintOption, UmbraNetwork } from '../types';

interface NetworkConfig {
  rpcUrl: string;
  wsUrl: string;
  indexerApiEndpoint: string;
  relayerApiEndpoint: string;
}

export const UMBRA_NETWORK_CONFIG: Record<UmbraNetwork, NetworkConfig> = {
  devnet: {
    rpcUrl: 'https://api.devnet.solana.com',
    wsUrl: 'wss://api.devnet.solana.com',
    indexerApiEndpoint: 'https://utxo-indexer.api.umbraprivacy.com',
    relayerApiEndpoint: 'https://relayer.api.umbraprivacy.com',
  },
  mainnet: {
    rpcUrl: 'https://api.mainnet-beta.solana.com',
    wsUrl: 'wss://api.mainnet-beta.solana.com',
    indexerApiEndpoint: 'https://utxo-indexer.api.umbraprivacy.com',
    relayerApiEndpoint: 'https://relayer.api.umbraprivacy.com',
  },
};

export const PRIVATE_MINT_OPTIONS: PrivateMintOption[] = [
  {
    symbol: 'USDC',
    mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    decimals: 6,
  },
  {
    symbol: 'SOL',
    mint: 'So11111111111111111111111111111111111111112',
    decimals: 9,
  },
];

export function getMintBySymbol(symbol: string): PrivateMintOption | undefined {
  return PRIVATE_MINT_OPTIONS.find((item) => item.symbol === symbol);
}

export function getMintByAddress(mint: string): PrivateMintOption | undefined {
  return PRIVATE_MINT_OPTIONS.find((item) => item.mint === mint);
}
