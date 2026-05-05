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
  StyleSheet,
} from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { SegmentedControl } from '../components/shared/SegmentedControl';
import { Modal } from '../components/shared/Modal';
import { useVeilStore } from '../store/useVeilStore';
import { useThemeTokens } from '../theme/useThemeTokens';
import { FONTS } from '../tokens/colors';
import type { Schedule, PayoutToken } from '../types';

const SCHEDULES: Schedule[] = ['Weekly', 'Monthly', 'Bi-Weekly'];
const PAYOUT_TOKENS: PayoutToken[] = ['USDC', 'SOL', 'Fiat (NGN)'];

/** Parse 'YYYY-MM-DD' to a JS Date */
function parseDateStr(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

/** Parse 'HH:mm' to a JS Date anchored on today */
function parseTimeStr(s: string): Date {
  const [h, min] = s.split(':').map(Number);
  const d = new Date();
  d.setHours(h ?? 9, min ?? 0, 0, 0);
  return d;
}

/** Format Date to 'YYYY-MM-DD' */
function formatDate(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/** Format Date to 'HH:mm' */
function formatTime(d: Date): string {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function PayrollScreen() {
  const {
    payrollSchedule,
    setPayrollSchedule,
    payrollDate,
    setPayrollDate,
    payrollTime,
    setPayrollTime,
    payrollToken,
    setPayrollToken,
    recipients,
    addRecipient,
    removeRecipient,
    updateRecipient,
    showToast,
  } = useVeilStore();
  const c = useThemeTokens();

  const [modalOpen, setModalOpen] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 380, useNativeDriver: true }),
      Animated.timing(translateAnim, { toValue: 0, duration: 380, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, translateAnim]);

  const total = recipients.reduce(
    (sum, r) => sum + (parseFloat(r.amount) || 0),
    0
  );

  const handlePayrollTokenChange = (token: PayoutToken) => {
    if (token === 'Fiat (NGN)') {
      showToast('FIAT PAYROLL COMING SOON 🚧');
      return;
    }
    setPayrollToken(token);
  };

  const handleConfirm = () => {
    setModalOpen(false);
    showToast('LOCKED TO VAULT 🔒');
  };

  const onDateChange = (_: DateTimePickerEvent, selected?: Date) => {
    setShowDatePicker(false);
    if (selected) setPayrollDate(formatDate(selected));
  };

  const onTimeChange = (_: DateTimePickerEvent, selected?: Date) => {
    setShowTimePicker(false);
    if (selected) setPayrollTime(formatTime(selected));
  };

  const summaryRows = [
    { key: 'Recipients', value: String(recipients.length) },
    { key: 'Schedule', value: `${payrollSchedule} · ${payrollDate}` },
    { key: 'Network Fee', value: '~$0.002' },
    { key: 'Privacy', value: 'PRIVATE', badge: true },
    { key: 'Confirm window', value: '2 hrs before' },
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
            PAYROLL
          </Text>
          <View style={styles.accentBar} />
          <Text style={[styles.subheading, { color: c.text2, fontFamily: FONTS.mono }]}>
            Amounts hidden from each other. Vault locks funds until release.
          </Text>
        </View>

        <View style={styles.form}>
          {/* Schedule */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: c.text3 }]}>Schedule</Text>
            <SegmentedControl
              options={SCHEDULES}
              value={payrollSchedule}
              onChange={setPayrollSchedule}
            />
          </View>

          {/* Date + Time row */}
          <View style={styles.dateTimeRow}>
            <View style={[styles.fieldGroup, { flex: 1 }]}>
              <Text style={[styles.fieldLabel, { color: c.text3 }]}>Release Date</Text>
              <Pressable
                onPress={() => setShowDatePicker(true)}
                style={({ pressed }) => [
                  styles.dateBtn,
                  {
                    backgroundColor: pressed ? c.hover : c.inputBg,
                    borderColor: c.borderStrong,
                  },
                ]}
              >
                <Text style={[styles.dateBtnText, { color: c.text, fontFamily: FONTS.mono }]}>
                  {payrollDate}
                </Text>
              </Pressable>
            </View>

            <View style={[styles.fieldGroup, { flex: 1 }]}>
              <Text style={[styles.fieldLabel, { color: c.text3 }]}>Time (WAT)</Text>
              <Pressable
                onPress={() => setShowTimePicker(true)}
                style={({ pressed }) => [
                  styles.dateBtn,
                  {
                    backgroundColor: pressed ? c.hover : c.inputBg,
                    borderColor: c.borderStrong,
                  },
                ]}
              >
                <Text style={[styles.dateBtnText, { color: c.text, fontFamily: FONTS.mono }]}>
                  {payrollTime}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Native pickers (shown only when triggered) */}
          {showDatePicker && (
            <DateTimePicker
              value={parseDateStr(payrollDate)}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onDateChange}
            />
          )}
          {showTimePicker && (
            <DateTimePicker
              value={parseTimeStr(payrollTime)}
              mode="time"
              is24Hour
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onTimeChange}
            />
          )}

          {/* Payout token */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: c.text3 }]}>Payout Token</Text>
            <SegmentedControl
              options={PAYOUT_TOKENS}
              value={payrollToken}
              onChange={handlePayrollTokenChange}
            />
          </View>

          {/* Recipients header */}
          <Text style={[styles.fieldLabel, { color: c.text3, marginBottom: -4 }]}>
            Recipients
          </Text>

          {/* Recipients list */}
          <View
            style={[
              styles.recipientsList,
              {
                backgroundColor: c.border,
                borderTopColor: c.border,
                borderBottomColor: c.border,
              },
            ]}
          >
            {recipients.map((recipient, index) => (
              <RecipientRow
                key={recipient.id}
                index={index}
                recipient={recipient}
                payrollToken={payrollToken}
                onUpdate={(field, val) =>
                  updateRecipient(recipient.id, field, val)
                }
                onRemove={() => removeRecipient(recipient.id)}
              />
            ))}
          </View>

          {/* Add recipient */}
          <Pressable
            onPress={addRecipient}
            style={({ pressed }) => [
              styles.addBtn,
              {
                borderColor: pressed ? c.text : c.borderStrong,
              },
            ]}
          >
            {({ pressed }) => (
              <Text
                style={[
                  styles.addBtnText,
                  {
                    color: pressed ? c.text : c.text2,
                    fontFamily: FONTS.body,
                  },
                ]}
              >
                + Add Recipient
              </Text>
            )}
          </Pressable>

          {/* Summary + CTA */}
          <PayrollSummary rows={summaryRows} total={total} payrollToken={payrollToken} />

          <SignButton onSign={() => setModalOpen(true)} />
        </View>
      </Animated.ScrollView>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="LOCK TO VAULT"
        rows={[
          { key: 'Total', value: `${total.toFixed(2)} ${payrollToken}`, accent: true },
          { key: 'Recipients', value: String(recipients.length) },
          { key: 'Release', value: `${payrollDate} · ${payrollTime}` },
          { key: 'Confirm window', value: '2 hrs before release' },
          { key: 'Privacy', value: 'PRIVATE', badge: true },
        ]}
        confirmLabel="SIGN & LOCK 🔒"
        onConfirm={handleConfirm}
      />
    </KeyboardAvoidingView>
  );
}

/* ── Sub-components ── */

interface RecipientRowProps {
  index: number;
  recipient: { id: string; name: string; address: string; amount: string };
  payrollToken: string;
  onUpdate: (field: 'name' | 'address' | 'amount', value: string) => void;
  onRemove: () => void;
}

function RecipientRow({
  index,
  recipient,
  payrollToken,
  onUpdate,
  onRemove,
}: RecipientRowProps) {
  const c = useThemeTokens();
  const [nameFocused, setNameFocused] = useState(false);
  const [addrFocused, setAddrFocused] = useState(false);
  const [amtFocused, setAmtFocused] = useState(false);

  return (
    <View style={[styles.recipientRow, { backgroundColor: c.card }]}>
      <View
        style={[
          styles.recipientNum,
          { borderColor: c.borderStrong },
        ]}
      >
        <Text style={[styles.recipientNumText, { color: c.text3 }]}>
          {index + 1}
        </Text>
      </View>

      <View style={styles.recipientInputs}>
        <TextInput
          placeholder="Name"
          placeholderTextColor={c.text3}
          value={recipient.name}
          onChangeText={(v) => onUpdate('name', v)}
          onFocus={() => setNameFocused(true)}
          onBlur={() => setNameFocused(false)}
          style={[
            styles.recipientInput,
            {
              backgroundColor: c.inputBg,
              borderColor: nameFocused ? c.text : c.borderStrong,
              color: c.text,
              fontFamily: FONTS.mono,
            },
          ]}
        />
        <TextInput
          placeholder="Wallet or phone"
          placeholderTextColor={c.text3}
          value={recipient.address}
          onChangeText={(v) => onUpdate('address', v)}
          onFocus={() => setAddrFocused(true)}
          onBlur={() => setAddrFocused(false)}
          style={[
            styles.recipientInput,
            {
              backgroundColor: c.inputBg,
              borderColor: addrFocused ? c.text : c.borderStrong,
              color: c.text,
              fontFamily: FONTS.mono,
            },
          ]}
        />
        <TextInput
          placeholder={`Amount (${payrollToken})`}
          placeholderTextColor={c.text3}
          value={recipient.amount}
          onChangeText={(v) => onUpdate('amount', v)}
          onFocus={() => setAmtFocused(true)}
          onBlur={() => setAmtFocused(false)}
          keyboardType="decimal-pad"
          style={[
            styles.recipientInput,
            {
              backgroundColor: c.inputBg,
              borderColor: amtFocused ? c.text : c.borderStrong,
              color: c.text,
              fontFamily: FONTS.mono,
            },
          ]}
        />
      </View>

      <Pressable
        onPress={onRemove}
        style={({ pressed }) => [
          styles.removeBtn,
          {
            borderColor: pressed ? '#ff5555' : c.borderStrong,
          },
        ]}
      >
        {({ pressed }) => (
          <Text style={[styles.removeBtnText, { color: pressed ? '#ff5555' : c.text3 }]}>
            ×
          </Text>
        )}
      </Pressable>
    </View>
  );
}

type SummaryRow = { readonly key: string; readonly value: string; readonly badge?: boolean };

function PayrollSummary({
  rows,
  total,
  payrollToken,
}: {
  rows: readonly SummaryRow[];
  total: number;
  payrollToken: string;
}) {
  const c = useThemeTokens();
  return (
    <View style={[styles.summary, { borderColor: c.borderStrong }]}>
      <Text style={[styles.summaryTitle, { color: c.text3 }]}>Summary</Text>
      {rows.map((row) => (
        <View
          key={row.key}
          style={[styles.summaryRow, { borderBottomColor: c.border }]}
        >
          <Text style={[styles.summaryKey, { color: c.text2 }]}>{row.key}</Text>
          {row.badge ? (
            <View style={[styles.summaryBadge, { borderColor: c.borderStrong }]}>
              <Text
                style={[
                  styles.summaryBadgeText,
                  { color: c.text3, fontFamily: FONTS.mono },
                ]}
              >
                {row.value}
              </Text>
            </View>
          ) : (
            <Text style={[styles.summaryValue, { color: c.text, fontFamily: FONTS.mono }]}>
              {row.value}
            </Text>
          )}
        </View>
      ))}
      <Text style={[styles.summaryTotal, { borderTopColor: c.border }]}>
        {total.toFixed(2)} {payrollToken}
      </Text>
      <Text style={[styles.summaryTotalSub, { color: c.text3, fontFamily: FONTS.mono }]}>
        total to vault
      </Text>
    </View>
  );
}

function SignButton({ onSign }: { onSign: () => void }) {
  const c = useThemeTokens();
  return (
    <Pressable
      onPress={onSign}
      style={({ pressed }) => [
        styles.signBtn,
        {
          borderColor: pressed ? '#f79e07' : c.text,
          backgroundColor: pressed ? '#f79e07' : c.text,
        },
      ]}
    >
      {({ pressed }) => (
        <Text
          style={[
            styles.signBtnText,
            {
              fontFamily: FONTS.heading,
              color: pressed ? '#0a0a0a' : c.bg,
            },
          ]}
        >
          SIGN & LOCK TO VAULT
        </Text>
      )}
    </Pressable>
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
  dateTimeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateBtn: {
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dateBtnText: {
    fontSize: 15,
  },
  recipientsList: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    gap: 1,
  },
  recipientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 10,
  },
  recipientNum: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    flexShrink: 0,
  },
  recipientNumText: {
    fontSize: 11,
    fontWeight: '700',
  },
  recipientInputs: {
    flex: 1,
    gap: 6,
  },
  recipientInput: {
    borderWidth: 1.5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
  },
  removeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    flexShrink: 0,
  },
  removeBtnText: {
    fontSize: 18,
    lineHeight: 20,
  },
  addBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  summary: {
    borderWidth: 1.5,
    padding: 16,
  },
  summaryTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    borderBottomWidth: 1,
  },
  summaryKey: {
    fontSize: 12,
  },
  summaryValue: {
    fontSize: 12,
  },
  summaryBadge: {
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  summaryBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  summaryTotal: {
    textAlign: 'center',
    fontSize: 26,
    fontWeight: '500',
    color: '#f79e07',
    fontFamily: FONTS.mono,
    paddingTop: 16,
    paddingBottom: 4,
    marginTop: 12,
    borderTopWidth: 1,
  },
  summaryTotalSub: {
    textAlign: 'center',
    fontSize: 13,
    paddingBottom: 4,
  },
  signBtn: {
    borderWidth: 2,
    paddingVertical: 16,
    alignItems: 'center',
  },
  signBtnText: {
    fontSize: 20,
    letterSpacing: 1.6,
  },
});
