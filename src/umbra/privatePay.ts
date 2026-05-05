import {
  getPublicBalanceToReceiverClaimableUtxoCreatorFunction,
} from '@umbra-privacy/sdk';
import { getCreateReceiverClaimableUtxoFromPublicBalanceProver } from '@umbra-privacy/web-zk-prover';
import type { PrivatePaymentExecution } from '../types';
import { getMintByAddress } from './constants';
import type { UmbraClient } from './client';
import { ensureUmbraUserReady, toAtomicAmount } from './privatePay.shared';

export * from './privatePay.shared';

interface ExecutePrivatePaymentParams {
  client: UmbraClient;
  merchantAddress: string;
  mint: string;
  amountUi: string;
}

export async function executePrivatePayment({
  client,
  merchantAddress,
  mint,
  amountUi,
}: ExecutePrivatePaymentParams): Promise<PrivatePaymentExecution> {
  await ensureUmbraUserReady(client);

  const mintInfo = getMintByAddress(mint);
  if (!mintInfo) {
    throw new Error('Unsupported mint');
  }

  const amount = toAtomicAmount(amountUi, mintInfo.decimals);
  const zkProver = getCreateReceiverClaimableUtxoFromPublicBalanceProver();
  const createUtxo = getPublicBalanceToReceiverClaimableUtxoCreatorFunction(
    { client },
    { zkProver }
  );

  const result = await createUtxo({
    destinationAddress: merchantAddress as never,
    mint: mint as never,
    amount: amount as never,
  });

  const signature =
    typeof result === 'string'
      ? result
      : 'queueSignature' in result
        ? String(result.queueSignature)
        : '';

  return {
    requestId: `req-${Date.now()}`,
    senderAddress: client.signer.address,
    queueSignature: signature,
    status: 'success',
    completedAt: Date.now(),
  };
}
