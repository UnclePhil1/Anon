import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Linking,
  StyleSheet,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import { SegmentedControl } from '../components/shared/SegmentedControl';
import { ToggleSwitch } from '../components/shared/ToggleSwitch';
import { useVeilStore } from '../store/useVeilStore';
import { useThemeTokens } from '../theme/useThemeTokens';
import { FONTS } from '../tokens/colors';
import type { Token } from '../types';

const TOKENS: Token[] = ['USDC', 'SOL', 'USDG'];

function generatePayLink(): string {
  const id = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `https://veil.pay/r/${id}`;
}

export function PayScreen() {
  const {
    payDescription,
    setPayDescription,
    payAmount,
    setPayAmount,
    payToken,
    setPayToken,
    payPrivate,
    setPayPrivate,
    payCustomerPhone,
    setPayCustomerPhone,
    showToast,
  } = useVeilStore();
  const c = useThemeTokens();
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 380, useNativeDriver: true }),
      Animated.timing(translateAnim, { toValue: 0, duration: 380, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, translateAnim]);

  const handleGenerate = () => {
    const link = generatePayLink();
    setGeneratedLink(link);
    showToast('PAYMENT LINK GENERATED ⚡');
  };

  const previewRows = [
    { key: 'Amount', value: payAmount ? `${payAmount} ${payToken}` : `— ${payToken}`, accent: true },
    { key: 'Fee', value: '~$0.0005', accent: false },
    { key: 'Settlement', value: '<1 second', accent: true },
    { key: 'Privacy', value: 'SHIELDED', badge: true },
  ] as const;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={{ opacity: fadeAnim, transform: [{ translateY: translateAnim }] } as never}
      >
        {/* Section header */}
        <View style={styles.header}>
          <Text style={[styles.heading, { color: c.text, fontFamily: FONTS.heading }]}>
            REQUEST PAY
          </Text>
          <View style={styles.accentBar} />
          <Text style={[styles.subheading, { color: c.text2, fontFamily: FONTS.mono }]}>
            Generate a shielded link. Customer pays via WhatsApp or QR.
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <FormField label="Description">
            <FocusableInput
              placeholder="e.g. Haircut, Invoice #045…"
              value={payDescription}
              onChangeText={setPayDescription}
              c={c}
            />
          </FormField>

          <FormField label="Amount">
            <View style={styles.amountWrapper}>
              <Text
                style={[
                  styles.amountPrefix,
                  { color: '#f79e07', fontFamily: FONTS.mono },
                ]}
              >
                {payToken}
              </Text>
              <FocusableInput
                placeholder="0.00"
                value={payAmount}
                onChangeText={setPayAmount}
                keyboardType="decimal-pad"
                c={c}
                style={{ paddingLeft: 68 }}
              />
            </View>
          </FormField>

          <FormField label="Token">
            <SegmentedControl
              options={TOKENS}
              value={payToken}
              onChange={setPayToken}
            />
          </FormField>

          <ToggleSwitch
            checked={payPrivate}
            onChange={setPayPrivate}
            label="Private Mode (Umbra)"
            description="Shields sender, amount & receiver on-chain"
          />

          <FormField label="Customer Phone (optional)">
            <FocusableInput
              placeholder="+234 800 000 0000"
              value={payCustomerPhone}
              onChangeText={setPayCustomerPhone}
              keyboardType="phone-pad"
              c={c}
            />
          </FormField>

          {/* Preview */}
          <PreviewPanel rows={previewRows} />

          {/* CTA */}
          <GenerateButton onGenerate={handleGenerate} generated={!!generatedLink} />

          {/* Result */}
          {generatedLink && (
            <GeneratedLinkPanel
              link={generatedLink}
              payAmount={payAmount}
              payToken={payToken}
              customerPhone={payCustomerPhone}
            />
          )}
        </View>
      </Animated.ScrollView>
    </KeyboardAvoidingView>
  );
}

/* ── Sub-components ── */

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const c = useThemeTokens();
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: c.text3 }]}>{label}</Text>
      {children}
    </View>
  );
}

interface FocusableInputProps {
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  keyboardType?: 'default' | 'decimal-pad' | 'phone-pad';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  c: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  style?: any;
}

function FocusableInput({
  placeholder,
  value,
  onChangeText,
  keyboardType = 'default',
  c,
  style,
}: FocusableInputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      placeholder={placeholder}
      placeholderTextColor={c.text3}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[
        styles.input,
        {
          backgroundColor: c.inputBg,
          borderColor: focused ? c.text : c.borderStrong,
          color: c.text,
          fontFamily: FONTS.mono,
        },
        style,
      ]}
    />
  );
}

type PreviewRow = {
  readonly key: string;
  readonly value: string;
  readonly accent?: boolean;
  readonly badge?: boolean;
};

function PreviewPanel({ rows }: { rows: readonly PreviewRow[] }) {
  const c = useThemeTokens();
  return (
    <View style={[styles.preview, { borderColor: c.borderStrong, backgroundColor: c.surface }]}>
      <Text style={[styles.previewTitle, { color: c.text3 }]}>Preview</Text>
      {rows.map((row) => (
        <View key={row.key} style={[styles.previewRow, { borderBottomColor: c.border }]}>
          <Text style={[styles.previewKey, { color: c.text2, fontFamily: FONTS.mono }]}>
            {row.key}
          </Text>
          {row.badge ? (
            <View style={[styles.previewBadge, { borderColor: c.borderStrong }]}>
              <Text style={[styles.previewBadgeText, { color: c.text3, fontFamily: FONTS.mono }]}>
                {row.value}
              </Text>
            </View>
          ) : (
            <Text
              style={[
                styles.previewValue,
                { color: row.accent ? '#f79e07' : c.text, fontFamily: FONTS.mono },
              ]}
            >
              {row.value}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}

function GenerateButton({
  onGenerate,
  generated,
}: {
  onGenerate: () => void;
  generated: boolean;
}) {
  const c = useThemeTokens();
  return (
    <Pressable
      onPress={onGenerate}
      style={({ pressed }) => [
        styles.generateBtn,
        {
          borderColor: pressed ? '#f79e07' : c.text,
          backgroundColor: pressed ? '#f79e07' : c.text,
        },
      ]}
    >
      {({ pressed }) => (
        <Text
          style={[
            styles.generateBtnText,
            {
              fontFamily: FONTS.heading,
              color: pressed ? '#0a0a0a' : c.bg,
            },
          ]}
        >
          {generated ? 'REGENERATE LINK' : 'GENERATE LINK'}
        </Text>
      )}
    </Pressable>
  );
}

function GeneratedLinkPanel({
  link,
  payAmount,
  payToken,
  customerPhone,
}: {
  link: string;
  payAmount: string;
  payToken: Token;
  customerPhone: string;
}) {
  const c = useThemeTokens();
  const [copied, setCopied] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateAnim = useRef(new Animated.Value(20)).current;
  const dotOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 320, useNativeDriver: true }),
      Animated.timing(translateAnim, { toValue: 0, duration: 320, useNativeDriver: true }),
    ]).start();

    const blink = Animated.loop(
      Animated.sequence([
        Animated.timing(dotOpacity, { toValue: 0.2, duration: 700, useNativeDriver: true }),
        Animated.timing(dotOpacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    );
    blink.start();
    return () => blink.stop();
  }, [fadeAnim, translateAnim, dotOpacity]);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = async () => {
    const phone = customerPhone.replace(/\D/g, '');
    if (!phone) return;
    const url = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(link)}`;
    await Linking.openURL(url).catch(() => {});
  };

  return (
    <Animated.View
      style={[
        styles.resultPanel,
        {
          borderColor: '#f79e07',
          backgroundColor: c.surface,
          opacity: fadeAnim,
          transform: [{ translateY: translateAnim }],
        },
      ]}
    >
      {/* Header */}
      <View style={styles.resultHeader}>
        <View>
          <Text style={[styles.resultTitle, { color: '#f79e07', fontFamily: FONTS.heading }]}>
            LINK GENERATED
          </Text>
          {payAmount ? (
            <Text style={[styles.resultSub, { color: c.text3, fontFamily: FONTS.mono }]}>
              {payAmount} {payToken} · shielded
            </Text>
          ) : null}
        </View>
        <Animated.View
          style={[styles.resultDot, { backgroundColor: '#f79e07', opacity: dotOpacity }]}
        />
      </View>

      {/* QR */}
      <View style={[styles.qrWrapper, { borderColor: c.border }]}>
        <QRCode
          value={link}
          size={172}
          color="#0a0a0a"
          backgroundColor="#ffffff"
        />
      </View>

      {/* Link + copy */}
      <View
        style={[
          styles.linkRow,
          { backgroundColor: c.inputBg, borderColor: c.borderStrong },
        ]}
      >
        <Text
          style={[styles.linkText, { color: c.text2, fontFamily: FONTS.mono }]}
          numberOfLines={1}
          ellipsizeMode="middle"
        >
          {link}
        </Text>
        <Pressable
          onPress={handleCopy}
          style={[
            styles.copyBtn,
            { backgroundColor: copied ? '#f79e07' : c.text },
          ]}
        >
          <Text style={[styles.copyBtnText, { color: copied ? '#0a0a0a' : c.bg }]}>
            {copied ? 'COPIED!' : 'COPY'}
          </Text>
        </Pressable>
      </View>

      {/* WhatsApp share */}
      {customerPhone ? (
        <Pressable
          onPress={handleWhatsApp}
          style={({ pressed }) => [
            styles.whatsappBtn,
            { borderColor: pressed ? c.borderStrong : c.border, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Text style={[styles.whatsappBtnText, { color: c.text2, fontFamily: FONTS.body }]}>
            📲 Send via WhatsApp to {customerPhone}
          </Text>
        </Pressable>
      ) : (
        <Text style={[styles.resultFooter, { color: c.text3, fontFamily: FONTS.mono }]}>
          Share link or show QR to your customer to collect payment.
        </Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 32,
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
    marginBottom: 4,
  },
  subheading: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  form: {
    paddingHorizontal: 20,
    gap: 16,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  input: {
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  amountWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  amountPrefix: {
    position: 'absolute',
    left: 14,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    zIndex: 1,
  },
  preview: {
    borderWidth: 1.5,
    padding: 16,
  },
  previewTitle: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  previewKey: {
    fontSize: 12,
  },
  previewValue: {
    fontSize: 12,
  },
  previewBadge: {
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  previewBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  generateBtn: {
    borderWidth: 2,
    paddingVertical: 16,
    alignItems: 'center',
  },
  generateBtnText: {
    fontSize: 20,
    letterSpacing: 1.6,
  },
  resultPanel: {
    borderWidth: 2,
    padding: 20,
    paddingBottom: 24,
    alignItems: 'center',
    gap: 16,
  },
  resultHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  resultTitle: {
    fontSize: 18,
    letterSpacing: 1.4,
  },
  resultSub: {
    fontSize: 11,
    marginTop: 2,
  },
  resultDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  qrWrapper: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderWidth: 1.5,
  },
  linkRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  linkText: {
    flex: 1,
    fontSize: 11,
  },
  copyBtn: {
    flexShrink: 0,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  copyBtnText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    fontFamily: FONTS.body,
  },
  whatsappBtn: {
    width: '100%',
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  whatsappBtnText: {
    fontSize: 13,
  },
  resultFooter: {
    fontSize: 10,
    textAlign: 'center',
    letterSpacing: 0.4,
    lineHeight: 15,
  },
});
