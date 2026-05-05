import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Animated,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeContext } from '../../theme/ThemeProvider';
import { useThemeTokens } from '../../theme/useThemeTokens';
import { useVeilWallet } from '../../providers/WalletProvider';
import { WalletModal } from '../shared/WalletModal';
import { FONTS } from '../../tokens/colors';

// Blinking dot animation for connected state
function BlinkingDot({ color }: { color: string }) {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.2,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[styles.dot, { backgroundColor: color, opacity }]}
    />
  );
}

function WalletChip() {
  const { publicKey, connected, disconnect } = useVeilWallet();
  const [modalOpen, setModalOpen] = useState(false);
  const c = useThemeTokens();

  const truncated = publicKey
    ? `${publicKey.toBase58().slice(0, 4)}…${publicKey.toBase58().slice(-4)}`
    : null;

  if (connected && truncated) {
    return (
      <Pressable
        onPress={disconnect}
        style={({ pressed }) => [
          styles.chip,
          {
            backgroundColor: pressed ? c.hover : c.surface,
            borderColor: c.borderStrong,
          },
        ]}
      >
        <BlinkingDot color="#f79e07" />
        <Text style={[styles.chipText, { color: c.text2, fontFamily: FONTS.mono }]}>
          {truncated}
        </Text>
      </Pressable>
    );
  }

  return (
    <>
      <Pressable
        onPress={() => setModalOpen(true)}
        style={({ pressed }) => [
          styles.chip,
          {
            backgroundColor: pressed ? c.hover : c.surface,
            borderColor: c.borderStrong,
          },
        ]}
      >
        <View style={[styles.dot, { backgroundColor: c.text3 }]} />
        <Text style={[styles.chipText, { color: c.text2, fontFamily: FONTS.mono }]}>
          Connect Wallet
        </Text>
      </Pressable>
      <WalletModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}

interface TopBarProps {
  onToggleTheme: () => void;
}

export function TopBar({ onToggleTheme }: TopBarProps) {
  const insets = useSafeAreaInsets();
  const c = useThemeTokens();
  const { resolvedTheme } = useThemeContext();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + 12,
          borderBottomColor: c.text,
          backgroundColor: c.bg,
        },
      ]}
    >
      <Text style={[styles.logo, { color: c.text, fontFamily: FONTS.heading }]}>
        VEIL
      </Text>

      <View style={styles.actions}>
        <Pressable
          onPress={onToggleTheme}
          style={({ pressed }) => [
            styles.themeBtn,
            {
              borderColor: c.borderStrong,
              backgroundColor: pressed ? c.hover : 'transparent',
            },
          ]}
        >
          <Text style={styles.themeBtnIcon}>
            {resolvedTheme === 'dark' ? '☀' : '🌙'}
          </Text>
        </Pressable>
        <WalletChip />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 2,
    zIndex: 50,
  },
  logo: {
    fontSize: 30,
    letterSpacing: 3.6,
    lineHeight: 34,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  themeBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  themeBtnIcon: {
    fontSize: 15,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1.5,
    gap: 6,
  },
  chipText: {
    fontSize: 11,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
