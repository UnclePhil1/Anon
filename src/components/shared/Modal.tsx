import React, { type ReactNode } from 'react';
import {
  Modal as RNModal,
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useThemeTokens } from '../../theme/useThemeTokens';
import { FONTS } from '../../tokens/colors';

interface ModalRow {
  key: string;
  value: ReactNode;
  accent?: boolean;
  badge?: boolean;
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  rows: ModalRow[];
  cancelLabel?: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export function Modal({
  open,
  onClose,
  title,
  rows,
  cancelLabel = 'CANCEL',
  confirmLabel,
  onConfirm,
}: ModalProps) {
  const c = useThemeTokens();

  return (
    <RNModal
      visible={open}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
      >
        {/* Stop propagation so tapping the sheet doesn't close it */}
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: c.bg,
              borderColor: c.text,
            },
          ]}
          onPress={() => {}}
        >
          <Text
            style={[
              styles.title,
              { color: c.text, fontFamily: FONTS.heading },
            ]}
          >
            {title}
          </Text>

          <View style={[styles.rowsContainer, { borderTopColor: c.border }]}>
            {rows.map((row) => (
              <View
                key={row.key}
                style={[styles.row, { borderBottomColor: c.border }]}
              >
                <Text style={[styles.rowKey, { color: c.text2, fontFamily: FONTS.mono }]}>
                  {row.key}
                </Text>
                {row.badge ? (
                  <View
                    style={[
                      styles.badge,
                      { borderColor: c.borderStrong },
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        { color: c.text3, fontFamily: FONTS.mono },
                      ]}
                    >
                      {row.value as string}
                    </Text>
                  </View>
                ) : (
                  <Text
                    style={[
                      styles.rowValue,
                      {
                        fontFamily: FONTS.mono,
                        color: row.accent ? c.accent : c.text,
                      },
                    ]}
                  >
                    {row.value as string}
                  </Text>
                )}
              </View>
            ))}
          </View>

          <View style={styles.buttons}>
            <Pressable
              style={({ pressed }) => [
                styles.btn,
                {
                  borderColor: c.text,
                  backgroundColor: pressed ? c.hover : 'transparent',
                  marginRight: 8,
                },
              ]}
              onPress={onClose}
            >
              <Text style={[styles.btnText, { color: c.text, fontFamily: FONTS.heading }]}>
                {cancelLabel}
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.btn,
                {
                  borderColor: pressed ? c.accent : c.text,
                  backgroundColor: pressed ? c.accent : c.text,
                },
              ]}
              onPress={onConfirm}
            >
              {({ pressed }) => (
                <Text
                  style={[
                    styles.btnText,
                    {
                      fontFamily: FONTS.heading,
                      color: pressed ? c.nearBlack : c.bg,
                    },
                  ]}
                >
                  {confirmLabel}
                </Text>
              )}
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderBottomWidth: 0,
    padding: 20,
    paddingBottom: 36,
  },
  title: {
    fontSize: 26,
    letterSpacing: 1.6,
    marginBottom: 20,
    lineHeight: 30,
  },
  rowsContainer: {
    borderTopWidth: 1,
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  rowKey: {
    fontSize: 13,
  },
  rowValue: {
    fontSize: 13,
    fontWeight: '500',
  },
  badge: {
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  buttons: {
    flexDirection: 'row',
  },
  btn: {
    flex: 1,
    borderWidth: 2,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnText: {
    fontSize: 18,
    letterSpacing: 1.4,
  },
});
