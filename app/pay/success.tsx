import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { RouteScaffold } from '../../src/components/layout/RouteScaffold';
import { useThemeTokens } from '../../src/theme/useThemeTokens';
import { FONTS } from '../../src/tokens/colors';
import { useVeilStore } from '../../src/store/useVeilStore';
import { getOrCreateUmbraClient } from '../../src/umbra/client';
import { getMintViewingKeyDeriver } from '@umbra-privacy/sdk';

export default function PaymentSuccessRoute() {
  const c = useThemeTokens();
  const router = useRouter();
  const { requestId = '', signature = '' } = useLocalSearchParams<{
    requestId?: string;
    signature?: string;
  }>();
  const { umbraNetwork, addViewingKey, showToast } = useVeilStore();

  const txSig = useMemo(
    () => (typeof signature === 'string' ? signature : ''),
    [signature]
  );

  const generateViewingKey = async () => {
    try {
      const client = await getOrCreateUmbraClient(umbraNetwork);
      const deriveMintVk = getMintViewingKeyDeriver({ client });
      // Default to USDC viewing scope for quick compliance export.
      const key = await deriveMintVk(
        'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v' as never
      );
      addViewingKey({
        requestId: String(requestId || `req-${Date.now()}`),
        mint: 'USDC',
        scope: 'mint',
        value: key.toString(),
        createdAt: Date.now(),
      });
      showToast('VIEWING KEY GENERATED');
    } catch {
      showToast('VIEWING KEY FAILED');
    }
  };

  return (
    <RouteScaffold>
      <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: '#f79e07', fontFamily: FONTS.heading }]}>
          PRIVATE PAYMENT SUCCESS
        </Text>
        <View style={[styles.panel, { borderColor: c.borderStrong, backgroundColor: c.surface }]}>
          <Text style={[styles.label, { color: c.text3 }]}>Request</Text>
          <Text style={[styles.value, { color: c.text2 }]}>{String(requestId || '-')}</Text>
          <Text style={[styles.label, { color: c.text3, marginTop: 10 }]}>Transaction Signature</Text>
          <Text style={[styles.value, { color: c.text2 }]}>{txSig || 'Pending'}</Text>
        </View>

        <Pressable
          onPress={generateViewingKey}
          style={({ pressed }) => [
            styles.btn,
            { borderColor: c.borderStrong, backgroundColor: pressed ? c.hover : 'transparent' },
          ]}
        >
          <Text style={[styles.btnText, { color: c.text2 }]}>GENERATE VIEWING KEY</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/')}
          style={({ pressed }) => [
            styles.btn,
            { borderColor: c.text, backgroundColor: pressed ? '#f79e07' : c.text },
          ]}
        >
          <Text style={[styles.homeText, { color: c.bg }]}>BACK TO HOME</Text>
        </Pressable>
      </ScrollView>
    </RouteScaffold>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 20,
    gap: 12,
    paddingBottom: 70,
  },
  title: {
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: 1.4,
  },
  panel: {
    borderWidth: 1.5,
    padding: 12,
  },
  label: {
    textTransform: 'uppercase',
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: '700',
  },
  value: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    marginTop: 4,
  },
  btn: {
    borderWidth: 1.5,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnText: {
    fontFamily: FONTS.mono,
    fontSize: 12,
  },
  homeText: {
    fontFamily: FONTS.heading,
    fontSize: 18,
    letterSpacing: 1,
  },
});
