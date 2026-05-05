import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Animated,
  StyleSheet,
} from 'react-native';
import { useThemeTokens } from '../theme/useThemeTokens';
import { FONTS } from '../tokens/colors';
import type { Screen, Transaction } from '../types';
import { useVeilStore } from '../store/useVeilStore';

const RECENT_TXS: Transaction[] = [
  {
    id: '1',
    icon: '🛍',
    name: 'Market Store · Lagos',
    meta: 'WhatsApp Pay',
    isPrivate: true,
    amount: '+120 USDC',
    isPositive: true,
    time: '2h ago',
  },
  {
    id: '2',
    icon: '👤',
    name: 'Payroll · Chidi A.',
    meta: 'Vault release',
    isPrivate: true,
    amount: '−450 USDC',
    isPositive: false,
    time: '1d ago',
  },
  {
    id: '3',
    icon: '⚡',
    name: 'Online Shop · QR Scan',
    meta: 'Solana Pay · 0.0005 SOL fee',
    isPrivate: false,
    amount: '+75 USDC',
    isPositive: true,
    time: '2d ago',
  },
  {
    id: '4',
    icon: '🔒',
    name: 'Vault Funded',
    meta: 'June payroll deposit',
    isPrivate: false,
    amount: '−2,000 USDC',
    isPositive: false,
    time: '3d ago',
  },
  {
    id: '5',
    icon: '📍',
    name: 'Cafe · Abuja NFC Tap',
    meta: 'NFC payment',
    isPrivate: true,
    amount: '+18 USDC',
    isPositive: true,
    time: '4d ago',
  },
];

interface HomeScreenProps {
  onNavigate: (screen: Screen) => void;
}

export function HomeScreen({ onNavigate }: HomeScreenProps) {
  const c = useThemeTokens();
  const { paymentExecutions, lastPrivateRequest, viewingKeys } = useVeilStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateAnim = useRef(new Animated.Value(20)).current;
  const dynamicStats = [
    {
      label: 'Private Requests',
      value: String(lastPrivateRequest ? 1 : 0),
      sub: lastPrivateRequest ? lastPrivateRequest.symbol : 'none',
      accent: true,
    },
    {
      label: 'Private Payments',
      value: String(paymentExecutions.length),
      sub: 'Umbra mixer flow',
      accent: false,
    },
    {
      label: 'Viewing Keys',
      value: String(viewingKeys.length),
      sub: 'compliance exports',
      accent: true,
      small: true,
    },
    {
      label: 'Network',
      value: lastPrivateRequest?.network ?? 'devnet',
      sub: 'active private mode',
      accent: false,
      small: true,
    },
  ];
  const recentPrivateTxs: Transaction[] =
    paymentExecutions.length > 0
      ? paymentExecutions.map((execution) => ({
          id: execution.requestId,
          icon: execution.status === 'success' ? '🔒' : execution.status === 'failed' ? '⚠️' : '⏳',
          name: `Umbra Private Pay · ${execution.requestId.slice(0, 8)}`,
          meta:
            execution.status === 'success'
              ? 'Receiver-claimable UTXO queued'
              : execution.error ?? 'Pending private computation',
          isPrivate: true,
          amount: execution.status === 'success' ? 'PRIVATE' : 'IN PROGRESS',
          isPositive: execution.status === 'success',
          time: execution.completedAt ? 'just now' : 'pending',
        }))
      : RECENT_TXS;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 380,
        useNativeDriver: true,
      }),
      Animated.timing(translateAnim, {
        toValue: 0,
        duration: 380,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, translateAnim]);

  return (
    <Animated.ScrollView
      style={{ flex: 1, backgroundColor: c.bg }}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View
        style={{ opacity: fadeAnim, transform: [{ translateY: translateAnim }] }}
      >
        {/* Section header */}
        <View style={styles.header}>
          <Text
            style={[
              styles.heading,
              { color: c.text, fontFamily: FONTS.heading },
            ]}
          >
            DASHBOARD
          </Text>
          <View style={styles.accentBar} />
        </View>

        {/* Stats grid — 2 columns */}
        <View
          style={[
            styles.statsGrid,
            { backgroundColor: c.border, borderTopColor: c.border, borderBottomColor: c.border },
          ]}
        >
          {dynamicStats.map((stat) => (
            <View
              key={stat.label}
              style={[styles.statCard, { backgroundColor: c.card }]}
            >
              <Text
                style={[styles.statLabel, { color: c.text3 }]}
              >
                {stat.label}
              </Text>
              <Text
                style={[
                  styles.statValue,
                  {
                    fontFamily: FONTS.mono,
                    fontSize: stat.small ? 16 : 22,
                    color: stat.accent ? '#f79e07' : c.text,
                  },
                ]}
              >
                {stat.value}
              </Text>
              <Text
                style={[styles.statSub, { color: c.text3, fontFamily: FONTS.mono }]}
              >
                {stat.sub}
              </Text>
            </View>
          ))}
        </View>

        {/* Quick actions — 2 columns */}
        <View
          style={[
            styles.quickActions,
            { backgroundColor: c.border, borderBottomColor: c.text },
          ]}
        >
          <Pressable
            onPress={() => onNavigate('pay')}
            style={({ pressed }) => [
              styles.actionCard,
              { backgroundColor: pressed ? c.hover : c.card },
            ]}
          >
            <View style={[styles.actionIcon, { borderColor: c.borderStrong }]}>
              <Text style={styles.actionIconEmoji}>⚡</Text>
            </View>
            <Text style={[styles.actionTitle, { color: c.text }]}>
              Request Payment
            </Text>
            <Text style={[styles.actionDesc, { color: c.text2 }]}>
              Generate a private pay link or QR
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onNavigate('payroll')}
            style={({ pressed }) => [
              styles.actionCard,
              styles.actionCardRight,
              {
                backgroundColor: pressed ? c.hover : c.card,
                borderLeftColor: c.border,
              },
            ]}
          >
            <View style={[styles.actionIcon, { borderColor: c.borderStrong }]}>
              <Text style={styles.actionIconEmoji}>◈</Text>
            </View>
            <Text style={[styles.actionTitle, { color: c.text }]}>
              Run Payroll
            </Text>
            <Text style={[styles.actionDesc, { color: c.text2 }]}>
              Schedule vault & pay team
            </Text>
          </Pressable>
        </View>

        {/* Vault bar */}
        <View
          style={[
            styles.vaultBar,
            {
              borderTopColor: c.border,
              borderBottomColor: c.text,
              backgroundColor: c.card,
            },
          ]}
        >
          <Text style={[styles.vaultLabel, { color: c.text3 }]}>
            Payroll Vault — June
          </Text>
          <View style={styles.vaultStats}>
            <Text style={[styles.vaultAmount, { color: c.text, fontFamily: FONTS.mono }]}>
              8,200 / 11,400 USDC
            </Text>
            <Text style={[styles.vaultRelease, { color: c.text2, fontFamily: FONTS.mono }]}>
              Release: Jun 30
            </Text>
          </View>
          {/* Progress track */}
          <View style={[styles.progressTrack, { backgroundColor: c.border }]}>
            <View style={styles.progressFill} />
          </View>
          <Text style={[styles.vaultMeta, { color: c.text3, fontFamily: FONTS.mono }]}>
            🔒 5 recipients · 72% funded · auto-release in 9d
          </Text>
        </View>

        {/* Recent activity */}
        <View>
          <View style={styles.activityHeader}>
            <Text style={[styles.activityTitle, { color: c.text3 }]}>
              Recent Activity
            </Text>
            <Text style={[styles.viewAll, { color: '#c97e00', fontFamily: FONTS.mono }]}>
              view all →
            </Text>
          </View>

          <View style={[styles.txList, { borderTopColor: c.border }]}>
            {recentPrivateTxs.map((tx) => (
              <Pressable
                key={tx.id}
                style={({ pressed }) => [
                  styles.txRow,
                  {
                    borderBottomColor: c.border,
                    backgroundColor: pressed ? c.hover : 'transparent',
                  },
                ]}
              >
                <View
                  style={[
                    styles.txIcon,
                    { borderColor: c.borderStrong, backgroundColor: c.surface },
                  ]}
                >
                  <Text style={styles.txIconEmoji}>{tx.icon}</Text>
                </View>

                <View style={styles.txInfo}>
                  <Text
                    style={[styles.txName, { color: c.text }]}
                    numberOfLines={1}
                  >
                    {tx.name}
                  </Text>
                  <View style={styles.txMeta}>
                    <Text style={[styles.txMetaText, { color: c.text2, fontFamily: FONTS.mono }]}>
                      {tx.meta}
                    </Text>
                    {tx.isPrivate && (
                      <View
                        style={[
                          styles.privateBadge,
                          { backgroundColor: c.badgeBg, borderColor: c.borderStrong },
                        ]}
                      >
                        <Text style={[styles.privateBadgeText, { color: c.text3 }]}>
                          PRIVATE
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                <View style={styles.txAmount}>
                  <Text
                    style={[
                      styles.txAmountValue,
                      {
                        fontFamily: FONTS.mono,
                        color: tx.isPositive ? '#f79e07' : c.text,
                      },
                    ]}
                  >
                    {tx.amount}
                  </Text>
                  <Text style={[styles.txTime, { color: c.text3, fontFamily: FONTS.mono }]}>
                    {tx.time}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </Animated.View>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  heading: {
    fontSize: 46,
    letterSpacing: 2.3,
    lineHeight: 48,
  },
  accentBar: {
    width: 48,
    height: 3,
    backgroundColor: '#f79e07',
    marginTop: 4,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 1,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginBottom: 1,
  },
  statCard: {
    width: '50%',
    padding: 18,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  statValue: {
    fontWeight: '500',
  },
  statSub: {
    fontSize: 10,
    marginTop: 2,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 1,
    borderBottomWidth: 2,
  },
  actionCard: {
    flex: 1,
    padding: 18,
    gap: 8,
  },
  actionCardRight: {
    borderLeftWidth: 1,
  },
  actionIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  actionIconEmoji: {
    fontSize: 18,
  },
  actionTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  actionDesc: {
    fontSize: 11,
    lineHeight: 15.4,
  },
  vaultBar: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 2,
  },
  vaultLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  vaultStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  vaultAmount: {
    fontSize: 12,
    fontWeight: '500',
  },
  vaultRelease: {
    fontSize: 12,
  },
  progressTrack: {
    height: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    width: '72%',
    backgroundColor: '#f79e07',
  },
  vaultMeta: {
    fontSize: 10,
    marginTop: 8,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
  },
  activityTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  viewAll: {
    fontSize: 11,
  },
  txList: {
    borderTopWidth: 1,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 14,
  },
  txIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    flexShrink: 0,
  },
  txIconEmoji: {
    fontSize: 16,
  },
  txInfo: {
    flex: 1,
    minWidth: 0,
  },
  txName: {
    fontSize: 13,
    fontWeight: '600',
  },
  txMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 6,
  },
  txMetaText: {
    fontSize: 11,
  },
  privateBadge: {
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderWidth: 1,
  },
  privateBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  txAmount: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  txAmountValue: {
    fontSize: 13,
    fontWeight: '500',
  },
  txTime: {
    fontSize: 10,
    marginTop: 2,
  },
});
