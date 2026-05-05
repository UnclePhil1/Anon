import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useThemeTokens } from '../../theme/useThemeTokens';
import { FONTS } from '../../tokens/colors';

export function PrivacyNotice() {
  const c = useThemeTokens();
  return (
    <View style={[styles.container, { borderColor: c.borderStrong, backgroundColor: c.surface }]}>
      <Text style={[styles.title, { color: '#c97e00', fontFamily: FONTS.heading }]}>
        PRIVATE BY UMBRA
      </Text>
      <Text style={[styles.body, { color: c.text2, fontFamily: FONTS.body }]}>
        This payment is fully private using Umbra. Sender, receiver, and amount are
        shielded through Umbra encrypted/mixer primitives.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1.5,
    padding: 12,
    gap: 6,
  },
  title: {
    fontSize: 14,
    letterSpacing: 1,
  },
  body: {
    fontSize: 12,
    lineHeight: 18,
  },
});
