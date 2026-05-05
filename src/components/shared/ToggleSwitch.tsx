import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, Animated, StyleSheet } from 'react-native';
import { useThemeTokens } from '../../theme/useThemeTokens';
import { FONTS } from '../../tokens/colors';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
}: ToggleSwitchProps) {
  const c = useThemeTokens();
  // Thumb slides from x=2 (off) to x=22 (on) within a 42px wide track
  const thumbX = useRef(new Animated.Value(checked ? 22 : 2)).current;

  useEffect(() => {
    Animated.timing(thumbX, {
      toValue: checked ? 22 : 2,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [checked, thumbX]);

  return (
    <Pressable
      onPress={() => onChange(!checked)}
      style={({ pressed }) => [
        styles.container,
        {
          borderColor: c.borderStrong,
          backgroundColor: pressed ? c.hover : c.surface,
        },
      ]}
    >
      <View style={styles.textBlock}>
        <Text style={[styles.label, { color: c.text }]}>{label}</Text>
        {description ? (
          <Text style={[styles.description, { color: c.text2 }]}>
            {description}
          </Text>
        ) : null}
      </View>

      {/* Track */}
      <View
        style={[
          styles.track,
          {
            borderColor: checked ? '#f79e07' : c.borderStrong,
            backgroundColor: checked ? '#f79e07' : c.badgeBg,
          },
        ]}
      >
        {/* Thumb */}
        <Animated.View
          style={[
            styles.thumb,
            {
              backgroundColor: checked ? '#0a0a0a' : c.text2,
              transform: [{ translateX: thumbX }],
            },
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderWidth: 1.5,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
  },
  description: {
    fontSize: 13,
    marginTop: 2,
  },
  track: {
    width: 42,
    height: 24,
    borderWidth: 1.5,
    flexShrink: 0,
    justifyContent: 'center',
  },
  thumb: {
    position: 'absolute',
    top: 2,
    width: 16,
    height: 16,
  },
});
