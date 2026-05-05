import { useCallback, useEffect, useMemo, useState } from 'react';
import * as Linking from 'expo-linking';
import {
  buildCheckoutUrlFromSolanaUri,
  buildSolanaPayUri,
  parsePaymentLink,
} from '../lib/solanaPayUri';
import type { PrivatePaymentRequest, UmbraNetwork } from '../types';

interface CreateRequestArgs {
  amount: string;
  mint: string;
  symbol: string;
  label: string;
  merchantAddress: string;
  merchantShieldAddress: string;
  network: UmbraNetwork;
}

export function usePrivatePayment() {
  const [pendingRequestFromLink, setPendingRequestFromLink] =
    useState<PrivatePaymentRequest | null>(null);

  const buildRequest = useCallback((args: CreateRequestArgs): PrivatePaymentRequest => {
    const id = `req-${Date.now()}`;
    const uri = buildSolanaPayUri({
      recipient: args.merchantShieldAddress,
      amount: args.amount,
      mint: args.mint,
      symbol: args.symbol,
      label: args.label,
      reference: id,
      network: args.network,
    });

    const checkoutUrl = buildCheckoutUrlFromSolanaUri(uri);

    return {
      id,
      amount: args.amount,
      mint: args.mint,
      symbol: args.symbol,
      label: args.label,
      merchantAddress: args.merchantAddress,
      merchantShieldAddress: args.merchantShieldAddress,
      network: args.network,
      uri: checkoutUrl,
      createdAt: Date.now(),
    };
  }, []);

  const parseIncomingUri = useCallback((uri: string): PrivatePaymentRequest => {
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
  }, []);

  useEffect(() => {
    let mounted = true;
    Linking.getInitialURL().then((initial) => {
      if (!mounted || !initial) return;
      try {
        setPendingRequestFromLink(parseIncomingUri(initial));
      } catch {
        // ignore malformed URL
      }
    });

    const sub = Linking.addEventListener('url', ({ url }) => {
      try {
        setPendingRequestFromLink(parseIncomingUri(url));
      } catch {
        // ignore malformed URL
      }
    });

    return () => {
      mounted = false;
      sub.remove();
    };
  }, [parseIncomingUri]);

  const clearPendingRequest = useCallback(() => setPendingRequestFromLink(null), []);

  return useMemo(
    () => ({
      buildRequest,
      parseIncomingUri,
      pendingRequestFromLink,
      clearPendingRequest,
    }),
    [buildRequest, parseIncomingUri, pendingRequestFromLink, clearPendingRequest]
  );
}
