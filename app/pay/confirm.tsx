import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BarCodeScanner } from 'expo-barcode-scanner';
import { RouteScaffold } from '../../src/components/layout/RouteScaffold';
import { PrivacyNotice } from '../../src/components/pay/PrivacyNotice';
import { useThemeTokens } from '../../src/theme/useThemeTokens';
import { FONTS } from '../../src/tokens/colors';
import { usePrivatePayment } from '../../src/hooks/usePrivatePayment';
import { useUmbraPay } from '../../src/hooks/useUmbraPay';
import { useVeilStore } from '../../src/store/useVeilStore';
import { useVeilWallet } from '../../src/providers/WalletProvider';

export default function PaymentConfirmRoute() {
  const c = useThemeTokens();
  const router = useRouter();
  const { uri: uriParam } = useLocalSearchParams<{ uri?: string }>();
  const [manualUri, setManualUri] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [cameraGranted, setCameraGranted] = useState<boolean | null>(null);

  const { pendingRequestFromLink, parseIncomingUri, clearPendingRequest } = usePrivatePayment();
  const { umbraNetwork, upsertPaymentExecution, showToast } = useVeilStore();
  const { connect, connected } = useVeilWallet();
  const { payPrivately, loading, error } = useUmbraPay(umbraNetwork);

  const request = useMemo(() => {
    const first = typeof uriParam === 'string' ? uriParam : '';
    const second = manualUri.trim();
    const candidate = first || second;
    try {
      if (candidate.startsWith('solana:') || candidate.startsWith('http://') || candidate.startsWith('https://')) {
        return parseIncomingUri(candidate);
      }
      return pendingRequestFromLink;
    } catch {
      return pendingRequestFromLink;
    }
  }, [uriParam, manualUri, parseIncomingUri, pendingRequestFromLink]);

  const askCamera = async () => {
    const { status } = await BarCodeScanner.requestPermissionsAsync();
    setCameraGranted(status === 'granted');
    setScannerOpen(status === 'granted');
  };

  const onPay = async () => {
    if (!request) {
      showToast('NO PAYMENT REQUEST');
      return;
    }
    try {
      if (!connected) {
        await connect();
      }

      const execution = await payPrivately({
        requestId: request.id,
        merchantAddress: request.merchantShieldAddress,
        mint: request.mint,
        amountUi: request.amount,
      });
      upsertPaymentExecution(execution);
      clearPendingRequest();
      showToast('PRIVATE PAYMENT SUBMITTED');
      router.push({
        pathname: '/pay/success',
        params: {
          requestId: request.id,
          signature: execution.queueSignature ?? '',
        },
      });
    } catch {
      upsertPaymentExecution({
        requestId: request.id,
        senderAddress: 'unknown',
        status: 'failed',
        error: error ?? 'Failed',
      });
      showToast('PRIVATE PAYMENT FAILED');
    }
  };

  return (
    <RouteScaffold>
      <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={styles.scroll}>
        <Text style={[styles.heading, { color: c.text, fontFamily: FONTS.heading }]}>
          PAYMENT CONFIRMATION
        </Text>
        <PrivacyNotice />

        <View style={[styles.card, { borderColor: c.borderStrong, backgroundColor: c.surface }]}>
          <Text style={[styles.label, { color: c.text3 }]}>Deep Link</Text>
          <TextInput
            value={manualUri}
            onChangeText={setManualUri}
            placeholder="Paste checkout URL/solana URI or scan QR"
            placeholderTextColor={c.text3}
            style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.inputBg }]}
          />
          <Pressable
            onPress={askCamera}
            style={({ pressed }) => [
              styles.secondaryBtn,
              { borderColor: c.borderStrong, backgroundColor: pressed ? c.hover : 'transparent' },
            ]}
          >
            <Text style={[styles.secondaryText, { color: c.text2 }]}>SCAN QR CODE</Text>
          </Pressable>
          {cameraGranted === false ? (
            <Text style={[styles.error, { color: '#f15d5d' }]}>Camera permission is required to scan QR.</Text>
          ) : null}
        </View>

        {scannerOpen ? (
          <View style={[styles.scannerWrap, { borderColor: c.borderStrong }]}>
            <BarCodeScanner
              style={StyleSheet.absoluteFillObject}
              onBarCodeScanned={({ data }) => {
                setManualUri(data);
                setScannerOpen(false);
              }}
            />
          </View>
        ) : null}

        {request ? (
          <View style={[styles.card, { borderColor: c.borderStrong, backgroundColor: c.surface }]}>
            <Text style={[styles.requestTitle, { color: c.text }]}>Request Summary</Text>
            <Text style={[styles.row, { color: c.text2 }]}>Amount: {request.amount} {request.symbol}</Text>
            <Text style={[styles.row, { color: c.text2 }]}>Merchant: {request.merchantShieldAddress}</Text>
            <Text style={[styles.row, { color: c.text2 }]}>Network: {request.network}</Text>
            <Text style={[styles.row, { color: c.text2 }]}>Label: {request.label}</Text>
          </View>
        ) : null}

        <Pressable
          disabled={loading || !request}
          onPress={onPay}
          style={({ pressed }) => [
            styles.cta,
            {
              borderColor: c.text,
              backgroundColor: pressed ? '#f79e07' : c.text,
              opacity: loading || !request ? 0.6 : 1,
            },
          ]}
        >
          <Text style={[styles.ctaText, { color: c.bg }]}>
            {loading ? 'PROCESSING PRIVATE PAYMENT...' : 'PAY PRIVATELY'}
          </Text>
        </Pressable>
        {error ? <Text style={[styles.error, { color: '#f15d5d' }]}>{error}</Text> : null}
      </ScrollView>
    </RouteScaffold>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 20,
    gap: 14,
    paddingBottom: 70,
  },
  heading: {
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: 1.4,
  },
  card: {
    borderWidth: 1.5,
    padding: 12,
    gap: 8,
  },
  label: {
    textTransform: 'uppercase',
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1.5,
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontFamily: FONTS.mono,
    fontSize: 12,
  },
  secondaryBtn: {
    borderWidth: 1.5,
    paddingVertical: 10,
    alignItems: 'center',
  },
  secondaryText: {
    fontFamily: FONTS.mono,
    fontSize: 11,
  },
  scannerWrap: {
    height: 220,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  requestTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  row: {
    fontFamily: FONTS.mono,
    fontSize: 12,
  },
  cta: {
    borderWidth: 2,
    paddingVertical: 14,
    alignItems: 'center',
  },
  ctaText: {
    fontFamily: FONTS.heading,
    fontSize: 22,
    letterSpacing: 1.2,
  },
  error: {
    fontSize: 12,
    fontFamily: FONTS.mono,
  },
});
