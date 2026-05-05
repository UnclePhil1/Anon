import type { PrivatePaymentRequest, UmbraNetwork } from '../types';

interface BuildParams {
  recipient: string;
  amount: string;
  mint: string;
  symbol: string;
  label: string;
  reference: string;
  network: UmbraNetwork;
}
const CHECKOUT_BASE_URL = 'https://veil.pay/pay/confirm';

export interface ParsedSolanaPayUri {
  recipient: string;
  amount: string;
  mint: string;
  symbol: string;
  label: string;
  reference: string;
  network: UmbraNetwork;
  uri: string;
}

function isHttpUrl(value: string): boolean {
  return value.startsWith('http://') || value.startsWith('https://');
}

export function buildSolanaPayUri(params: BuildParams): string {
  const query = new URLSearchParams({
    amount: params.amount,
    splToken: params.mint,
    label: params.label,
    reference: params.reference,
    network: params.network,
    symbol: params.symbol,
  });
  return `solana:${params.recipient}?${query.toString()}`;
}

export function parseSolanaPayUri(uri: string): ParsedSolanaPayUri {
  if (!uri.startsWith('solana:')) {
    throw new Error('Not a Solana Pay URI');
  }

  const [recipientPart, queryPart = ''] = uri.replace('solana:', '').split('?');
  const query = new URLSearchParams(queryPart);
  const networkRaw = query.get('network');
  const network: UmbraNetwork = networkRaw === 'mainnet' ? 'mainnet' : 'devnet';

  return {
    recipient: recipientPart,
    amount: query.get('amount') ?? '',
    mint: query.get('splToken') ?? '',
    symbol: query.get('symbol') ?? 'USDC',
    label: query.get('label') ?? 'Private Payment',
    reference: query.get('reference') ?? '',
    network,
    uri,
  };
}

export function buildCheckoutUrlFromSolanaUri(solanaUri: string): string {
  const query = new URLSearchParams({
    uri: solanaUri,
  });
  return `${CHECKOUT_BASE_URL}?${query.toString()}`;
}

export function parsePaymentLink(input: string): ParsedSolanaPayUri {
  if (input.startsWith('solana:')) {
    return parseSolanaPayUri(input);
  }

  if (isHttpUrl(input)) {
    const url = new URL(input);
    const embeddedUri = url.searchParams.get('uri');
    if (embeddedUri && embeddedUri.startsWith('solana:')) {
      return parseSolanaPayUri(embeddedUri);
    }
  }

  throw new Error('Unsupported payment link');
}

export function toPrivateRequestFromUri(uri: string): PrivatePaymentRequest {
  const parsed = parsePaymentLink(uri);
  return {
    id: parsed.reference || `req-${Date.now()}`,
    amount: parsed.amount,
    mint: parsed.mint,
    symbol: parsed.symbol,
    label: parsed.label,
    merchantAddress: parsed.recipient,
    merchantShieldAddress: parsed.recipient,
    network: parsed.network,
    uri: parsed.uri,
    createdAt: Date.now(),
  };
}
