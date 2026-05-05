import { createInMemorySigner, getUmbraClient } from '@umbra-privacy/sdk';
import type { UmbraNetwork } from '../types';
import { UMBRA_NETWORK_CONFIG } from './constants';

export type UmbraClient = Awaited<ReturnType<typeof getUmbraClient>>;

const clientCache = new Map<UmbraNetwork, Promise<UmbraClient>>();

/**
 * NOTE:
 * Umbra's production signer integration expects a full IUmbraSigner with
 * transaction + message signing. In this app shell we provide an in-memory signer
 * fallback so private Umbra flows can run end-to-end in development.
 */
export function getOrCreateUmbraClient(network: UmbraNetwork): Promise<UmbraClient> {
  const cached = clientCache.get(network);
  if (cached) return cached;

  const cfg = UMBRA_NETWORK_CONFIG[network];
  const promise = (async () => {
    const signer = await createInMemorySigner();
    return getUmbraClient({
      signer,
      network,
      rpcUrl: cfg.rpcUrl,
      rpcSubscriptionsUrl: cfg.wsUrl,
      indexerApiEndpoint: cfg.indexerApiEndpoint,
      deferMasterSeedSignature: true,
    });
  })();

  clientCache.set(network, promise);
  return promise;
}
