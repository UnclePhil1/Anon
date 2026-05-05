import { useCallback, useMemo, useState } from 'react';
import type { PrivatePaymentExecution, UmbraNetwork } from '../types';
import { getOrCreateUmbraClient } from '../umbra/client';
import {
  claimIncomingPrivatePayments,
  executePrivatePayment,
  prepareMerchantShieldAddress,
} from '../umbra/privatePay';
import { mapUmbraError } from '../umbra/errors';

export function useUmbraPay(network: UmbraNetwork) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const getMerchantShieldAddress = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const client = await getOrCreateUmbraClient(network);
      return await prepareMerchantShieldAddress({ client });
    } catch (err: unknown) {
      const message = mapUmbraError(err);
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [network]);

  const payPrivately = useCallback(
    async (params: {
      merchantAddress: string;
      mint: string;
      amountUi: string;
      requestId: string;
    }): Promise<PrivatePaymentExecution> => {
      setLoading(true);
      setError(null);
      try {
        const client = await getOrCreateUmbraClient(network);
        const result = await executePrivatePayment({
          client,
          merchantAddress: params.merchantAddress,
          mint: params.mint,
          amountUi: params.amountUi,
        });
        return { ...result, requestId: params.requestId };
      } catch (err: unknown) {
        const message = mapUmbraError(err);
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [network]
  );

  const claimAsMerchant = useCallback(async (): Promise<string[]> => {
    setLoading(true);
    setError(null);
    try {
      const client = await getOrCreateUmbraClient(network);
      return await claimIncomingPrivatePayments(client, network);
    } catch (err: unknown) {
      const message = mapUmbraError(err);
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [network]);

  return useMemo(
    () => ({
      loading,
      error,
      clearError,
      getMerchantShieldAddress,
      payPrivately,
      claimAsMerchant,
    }),
    [loading, error, clearError, getMerchantShieldAddress, payPrivately, claimAsMerchant]
  );
}
