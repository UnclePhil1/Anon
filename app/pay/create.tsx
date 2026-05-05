import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { RouteScaffold } from '../../src/components/layout/RouteScaffold';
import { SegmentedControl } from '../../src/components/shared/SegmentedControl';
import { PaymentRequestQRCode } from '../../src/components/pay/PaymentRequestQRCode';
import { useThemeTokens } from '../../src/theme/useThemeTokens';
import { FONTS } from '../../src/tokens/colors';
import { useUmbraPay } from '../../src/hooks/useUmbraPay';
import { usePrivatePayment } from '../../src/hooks/usePrivatePayment';
import { useNFCTap } from '../../src/hooks/useNFCTap';
import { useVeilStore } from '../../src/store/useVeilStore';
import { PRIVATE_MINT_OPTIONS, getMintByAddress, getMintBySymbol } from '../../src/umbra/constants';

const TOKENS = ['USDC', 'SOL', 'CUSTOM'];

export default function CreatePrivatePaymentRoute() {
  const c = useThemeTokens();
  const router = useRouter();
  const { showToast, setLastPrivateRequest, umbraNetwork, setUmbraNetwork } = useVeilStore();
  const [amount, setAmount] = useState('');
  const [label, setLabel] = useState('');
  const [symbolChoice, setSymbolChoice] = useState('USDC');
  const [customMint, setCustomMint] = useState('');
  const [createdUri, setCreatedUri] = useState<string | null>(null);

  const { buildRequest } = usePrivatePayment();
  const { getMerchantShieldAddress, loading, error } = useUmbraPay(umbraNetwork);
  const { startTapFlow, stopTapFlow, enabled: nfcEnabled, busy: nfcBusy, error: nfcError, lastReadAt } = useNFCTap();

  const selectedMint = useMemo(() => {
    if (symbolChoice === 'CUSTOM') {
      const existing = getMintByAddress(customMint);
      return {
        symbol: existing?.symbol ?? 'CUSTOM',
        mint: customMint,
      };
    }
    const found = getMintBySymbol(symbolChoice);
    return { symbol: found?.symbol ?? symbolChoice, mint: found?.mint ?? '' };
  }, [symbolChoice, customMint]);

  const createRequest = async () => {
    if (!amount || !selectedMint.mint) {
      showToast('ENTER AMOUNT + TOKEN');
      return;
    }
    try {
      const shieldAddress = await getMerchantShieldAddress();
      const request = buildRequest({
        amount,
        mint: selectedMint.mint,
        symbol: selectedMint.symbol,
        label: label || 'VEIL PRIVATE PAYMENT',
        merchantAddress: shieldAddress,
        merchantShieldAddress: shieldAddress,
        network: umbraNetwork,
      });
      setLastPrivateRequest(request);
      setCreatedUri(request.uri);
      showToast('PRIVATE PAYMENT REQUEST CREATED');
    } catch {
      showToast('REQUEST CREATION FAILED');
    }
  };

  const enableNfc = async () => {
    if (!createdUri) return;
    const ok = await startTapFlow(createdUri);
    showToast(ok ? 'NFC READY FOR TAP' : 'NFC TAP FAILED');
  };

  return (
    <RouteScaffold>
      <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={styles.scroll}>
        <Text style={[styles.heading, { color: c.text, fontFamily: FONTS.heading }]}>
          CREATE PRIVATE PAYMENT
        </Text>
        <Text style={[styles.sub, { color: c.text2, fontFamily: FONTS.mono }]}>
          Generate Umbra-protected checkout link (web-safe), QR, and tap handoff.
        </Text>

        <Field label="Network">
          <SegmentedControl
            options={['devnet', 'mainnet']}
            value={umbraNetwork}
            onChange={(v) => setUmbraNetwork(v as 'devnet' | 'mainnet')}
          />
        </Field>

        <Field label="Token">
          <SegmentedControl options={TOKENS} value={symbolChoice} onChange={setSymbolChoice} />
        </Field>

        {symbolChoice === 'CUSTOM' ? (
          <Field label="Custom Mint">
            <Input value={customMint} onChangeText={setCustomMint} placeholder="Mint address..." />
          </Field>
        ) : null}

        <Field label="Amount">
          <Input value={amount} onChangeText={setAmount} placeholder="0.00" />
        </Field>

        <Field label="Description / Label">
          <Input value={label} onChangeText={setLabel} placeholder="Invoice #123" />
        </Field>

        <Pressable
          onPress={createRequest}
          disabled={loading}
          style={({ pressed }) => [
            styles.cta,
            {
              borderColor: c.text,
              backgroundColor: pressed ? '#f79e07' : c.text,
              opacity: loading ? 0.6 : 1,
            },
          ]}
        >
          <Text style={[styles.ctaText, { color: c.bg }]}>
            {loading ? 'CREATING...' : 'CREATE PAYMENT REQUEST'}
          </Text>
        </Pressable>

        {error ? <Text style={[styles.error, { color: '#f15d5d' }]}>{error}</Text> : null}

        {createdUri ? (
          <>
            <PaymentRequestQRCode uri={createdUri} />
            {Platform.OS === 'android' ? (
              <>
                <Pressable
                  onPress={enableNfc}
                  disabled={nfcBusy}
                  style={({ pressed }) => [
                    styles.secondaryBtn,
                    {
                      borderColor: c.borderStrong,
                      backgroundColor: pressed ? c.hover : 'transparent',
                      opacity: nfcBusy ? 0.6 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.secondaryText, { color: c.text2 }]}>
                    {nfcBusy ? 'PREPARING NFC...' : nfcEnabled ? 'NFC TAP ACTIVE' : 'ENABLE NFC TAP TO PAY'}
                  </Text>
                </Pressable>
                {nfcEnabled ? (
                  <Pressable
                    onPress={stopTapFlow}
                    style={({ pressed }) => [
                      styles.secondaryBtn,
                      {
                        borderColor: c.borderStrong,
                        backgroundColor: pressed ? c.hover : 'transparent',
                      },
                    ]}
                  >
                    <Text style={[styles.secondaryText, { color: c.text2 }]}>DISABLE NFC TAP</Text>
                  </Pressable>
                ) : null}
                {nfcError ? (
                  <Text style={[styles.error, { color: '#f15d5d' }]}>{nfcError}</Text>
                ) : null}
                {lastReadAt ? (
                  <Text style={[styles.hint, { color: c.text3, fontFamily: FONTS.mono }]}>
                    Last tap read detected. URI was served over HCE.
                  </Text>
                ) : null}
              </>
            ) : null}
            <Pressable
              onPress={() => router.push({ pathname: '/pay/confirm', params: { uri: createdUri } })}
              style={({ pressed }) => [
                styles.secondaryBtn,
                {
                  borderColor: c.borderStrong,
                  backgroundColor: pressed ? c.hover : 'transparent',
                },
              ]}
            >
              <Text style={[styles.secondaryText, { color: c.text2 }]}>OPEN CUSTOMER CONFIRM</Text>
            </Pressable>
            <Text style={[styles.hint, { color: c.text3, fontFamily: FONTS.mono }]}>
              This shared link opens in browser first, so customers can review and pay
              without installing the app.
            </Text>
          </>
        ) : null}
      </ScrollView>
    </RouteScaffold>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const c = useThemeTokens();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: c.text3 }]}>{label}</Text>
      {children}
    </View>
  );
}

function Input(props: { value: string; onChangeText: (v: string) => void; placeholder: string }) {
  const c = useThemeTokens();
  return (
    <TextInput
      value={props.value}
      onChangeText={props.onChangeText}
      placeholder={props.placeholder}
      placeholderTextColor={c.text3}
      style={[styles.input, { color: c.text, borderColor: c.borderStrong, backgroundColor: c.inputBg }]}
    />
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 20,
    gap: 14,
    paddingBottom: 80,
  },
  heading: {
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: 1.8,
  },
  sub: {
    fontSize: 12,
    marginBottom: 6,
  },
  field: {
    gap: 6,
  },
  label: {
    textTransform: 'uppercase',
    fontSize: 11,
    letterSpacing: 1,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FONTS.mono,
    fontSize: 14,
  },
  cta: {
    borderWidth: 2,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  ctaText: {
    fontFamily: FONTS.heading,
    fontSize: 20,
    letterSpacing: 1.3,
  },
  error: {
    fontSize: 12,
    fontFamily: FONTS.mono,
  },
  secondaryBtn: {
    borderWidth: 1.5,
    paddingVertical: 11,
    alignItems: 'center',
  },
  secondaryText: {
    fontFamily: FONTS.mono,
    fontSize: 12,
  },
  hint: {
    fontSize: 10,
    lineHeight: 15,
  },
});
