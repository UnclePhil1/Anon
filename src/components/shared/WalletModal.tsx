import React from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  Linking,
  StyleSheet,
} from 'react-native';
import Constants from 'expo-constants';
import { useVeilWallet } from '../../providers/WalletProvider';
import { useThemeTokens } from '../../theme/useThemeTokens';
import { FONTS } from '../../tokens/colors';

interface WalletModalProps {
  open: boolean;
  onClose: () => void;
}

const isExpoGo =
  Constants.executionEnvironment === 'storeClient';

export function WalletModal({ open, onClose }: WalletModalProps) {
  const { connect, connecting } = useVeilWallet();
  const c = useThemeTokens();

  const handleConnect = async () => {
    onClose();
    await connect();
  };

  const openPhantom = () =>
    Linking.openURL('https://phantom.app/download').catch(() => {});
  const openSolflare = () =>
    Linking.openURL('https://solflare.com/download').catch(() => {});

  return (
    <Modal
      visible={open}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: c.bg, borderColor: c.text },
          ]}
          onPress={() => {}}
        >
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: c.border }]}>
            <View>
              <Text
                style={[
                  styles.title,
                  { color: c.text, fontFamily: FONTS.heading },
                ]}
              >
                CONNECT WALLET
              </Text>
              <Text style={[styles.subtitle, { color: c.text2 }]}>
                Select a wallet to connect to Veil
              </Text>
              {isExpoGo ? (
                <Text
                  style={[
                    styles.expoGoNotice,
                    { color: c.text3, borderColor: c.borderStrong },
                  ]}
                >
                  You are in Expo Go: on-device wallet connect needs a development
                  build (npx expo prebuild && npx expo run:android). Phantom/Solflare
                  still required on the phone.
                </Text>
              ) : null}
            </View>
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [
                styles.closeBtn,
                {
                  borderColor: c.borderStrong,
                  backgroundColor: pressed ? c.hover : 'transparent',
                },
              ]}
            >
              <Text style={[styles.closeBtnText, { color: c.text2 }]}>✕</Text>
            </Pressable>
          </View>

          {/* Mobile Wallet Adapter button — triggers device wallet picker */}
          <Text
            style={[
              styles.sectionLabel,
              { color: c.text3, fontFamily: FONTS.mono },
            ]}
          >
            DETECTED
          </Text>

          <Pressable
            onPress={handleConnect}
            disabled={connecting || isExpoGo}
            style={({ pressed }) => [
              styles.walletRow,
              {
                backgroundColor: pressed ? c.hover : c.surface,
                borderColor: pressed ? c.text : c.border,
                opacity: connecting || isExpoGo ? 0.6 : 1,
              },
            ]}
          >
            <View style={[styles.walletIcon, { backgroundColor: c.border }]}>
              <Text style={[styles.walletIconText, { color: c.text2 }]}>◎</Text>
            </View>
            <Text
              style={[
                styles.walletName,
                { color: c.text, fontFamily: FONTS.body },
              ]}
            >
              {connecting
                ? 'Connecting...'
                : isExpoGo
                  ? 'Solana Wallet (requires dev build)'
                  : 'Solana Wallet (MWA)'}
            </Text>
            <View style={styles.detectedBadge}>
              <Text style={styles.detectedBadgeText}>
                {connecting ? 'WAITING' : isExpoGo ? 'EXPO GO' : 'DETECTED'}
              </Text>
            </View>
          </Pressable>

          {/* Install section */}
          <Text
            style={[
              styles.sectionLabel,
              {
                color: c.text3,
                fontFamily: FONTS.mono,
                marginTop: 16,
              },
            ]}
          >
            INSTALL TO CONNECT
          </Text>

          <View style={styles.installRow}>
            <Pressable
              onPress={openPhantom}
              style={({ pressed }) => [
                styles.installBtn,
                {
                  borderColor: pressed ? c.borderStrong : c.border,
                  backgroundColor: pressed ? c.hover : 'transparent',
                },
              ]}
            >
              <Text style={[styles.installBtnText, { color: c.text2 }]}>
                Phantom
              </Text>
              <Text
                style={[
                  styles.installBtnSub,
                  { color: c.text3, fontFamily: FONTS.mono },
                ]}
              >
                phantom.app
              </Text>
            </Pressable>
            <Pressable
              onPress={openSolflare}
              style={({ pressed }) => [
                styles.installBtn,
                {
                  borderColor: pressed ? c.borderStrong : c.border,
                  backgroundColor: pressed ? c.hover : 'transparent',
                  marginLeft: 8,
                },
              ]}
            >
              <Text style={[styles.installBtnText, { color: c.text2 }]}>
                Solflare
              </Text>
              <Text
                style={[
                  styles.installBtnSub,
                  { color: c.text3, fontFamily: FONTS.mono },
                ]}
              >
                solflare.com
              </Text>
            </Pressable>
          </View>

          {/* Footer */}
          <Text
            style={[
              styles.footer,
              { color: c.text3, borderTopColor: c.border, fontFamily: FONTS.mono },
            ]}
          >
            By connecting, you agree to interact with the Solana blockchain.
            Your keys, your funds.
          </Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.82)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderBottomWidth: 0,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    borderBottomWidth: 1.5,
    paddingBottom: 14,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    letterSpacing: 1.7,
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 11,
    marginTop: 4,
  },
  expoGoNotice: {
    fontSize: 10,
    lineHeight: 15,
    marginTop: 10,
    padding: 10,
    borderWidth: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  closeBtnText: {
    fontSize: 14,
  },
  sectionLabel: {
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  walletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1.5,
    gap: 12,
  },
  walletIcon: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletIconText: {
    fontSize: 14,
  },
  walletName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  detectedBadge: {
    backgroundColor: 'rgba(247,158,7,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(247,158,7,0.25)',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  detectedBadgeText: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    color: '#f79e07',
    letterSpacing: 0.6,
  },
  installRow: {
    flexDirection: 'row',
  },
  installBtn: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    opacity: 0.7,
  },
  installBtnText: {
    fontSize: 12,
    fontWeight: '500',
  },
  installBtnSub: {
    fontSize: 10,
    marginTop: 2,
  },
  footer: {
    fontSize: 10,
    letterSpacing: 0.4,
    marginTop: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    lineHeight: 16,
  },
});
