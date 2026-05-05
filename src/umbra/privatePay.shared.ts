import {
  getUserAccountQuerierFunction,
  getUserRegistrationFunction,
} from '@umbra-privacy/sdk';
import type { UmbraClient } from './client';

interface PrepareMerchantParams {
  client: UmbraClient;
}

export function toAtomicAmount(amountUi: string, decimals: number): bigint {
  const [wholeRaw, fracRaw = ''] = amountUi.trim().split('.');
  const whole = wholeRaw || '0';
  const frac = fracRaw.padEnd(decimals, '0').slice(0, decimals);
  const normalized = `${whole}${frac}`.replace(/^0+(?=\d)/, '');
  if (!/^\d+$/.test(normalized)) {
    throw new Error('Invalid amount');
  }
  return BigInt(normalized);
}

export async function ensureUmbraUserReady(client: UmbraClient): Promise<void> {
  const query = getUserAccountQuerierFunction({ client });
  const current = await query(client.signer.address);
  const isReady =
    current.state === 'exists' &&
    current.data.isUserAccountX25519KeyRegistered &&
    current.data.isUserCommitmentRegistered;

  if (isReady) return;
  const register = getUserRegistrationFunction({ client });
  await register({ confidential: true, anonymous: true });
}

export async function prepareMerchantShieldAddress({
  client,
}: PrepareMerchantParams): Promise<string> {
  await ensureUmbraUserReady(client);
  return client.signer.address;
}

export async function claimIncomingPrivatePayments(
  _client: UmbraClient,
  _network: 'devnet' | 'mainnet'
): Promise<string[]> {
  // Claimer wiring is kept as a future-safe extension point.
  // Receiver claim currently runs in the pay flow itself.
  return [];
}
