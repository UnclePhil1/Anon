import type { PrivatePaymentExecution } from '../types';
import type { UmbraClient } from './client';

export * from './privatePay.shared';

interface ExecutePrivatePaymentParams {
  client: UmbraClient;
  merchantAddress: string;
  mint: string;
  amountUi: string;
}

/** ZK prover stack (snarkjs) is Node-oriented; native uses SDK-only flows from `privatePay.shared`. */
export async function executePrivatePayment(
  _params: ExecutePrivatePaymentParams
): Promise<PrivatePaymentExecution> {
  throw new Error(
    'Private shielded send with the ZK prover is not available in the native app. Use Expo web for this flow.'
  );
}
