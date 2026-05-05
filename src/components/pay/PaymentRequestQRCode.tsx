import React, { useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import { useThemeTokens } from '../../theme/useThemeTokens';
import { FONTS } from '../../tokens/colors';

interface PaymentRequestQRCodeProps {
  uri: string;
  title?: string;
}

export function PaymentRequestQRCode({
  uri,
  title = 'Private Payment Request',
}: PaymentRequestQRCodeProps) {
  const c = useThemeTokens();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await Clipboard.setStringAsync(uri);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const share = async () => {
    await Share.share({ message: uri, title });
  };

  return (
    <View style={[styles.container, { borderColor: c.borderStrong, backgroundColor: c.surface }]}>
      <View style={[styles.qrWrap, { borderColor: c.border }]}>
        <QRCode value={uri} size={170} color="#0a0a0a" backgroundColor="#ffffff" />
      </View>
      <Text numberOfLines={2} style={[styles.uri, { color: c.text2, fontFamily: FONTS.mono }]}>
        {uri}
      </Text>
      <View style={styles.actions}>
        <Pressable
          onPress={copy}
          style={({ pressed }) => [
            styles.btn,
            {
              borderColor: c.borderStrong,
              backgroundColor: pressed ? c.hover : 'transparent',
            },
          ]}
        >
          <Text style={[styles.btnText, { color: c.text2 }]}>{copied ? 'Copied' : 'Copy Link'}</Text>
        </Pressable>
        <Pressable
          onPress={share}
          style={({ pressed }) => [
            styles.btn,
            {
              borderColor: c.borderStrong,
              backgroundColor: pressed ? c.hover : 'transparent',
            },
          ]}
        >
          <Text style={[styles.btnText, { color: c.text2 }]}>Share</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1.5,
    padding: 14,
    gap: 12,
    alignItems: 'center',
  },
  qrWrap: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    padding: 10,
  },
  uri: {
    fontSize: 10,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  btn: {
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  btnText: {
    fontFamily: FONTS.body,
    fontSize: 12,
  },
});
