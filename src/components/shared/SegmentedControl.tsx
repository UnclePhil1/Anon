import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useThemeTokens } from '../../theme/useThemeTokens';
import { FONTS } from '../../tokens/colors';

interface SegmentedControlProps<T extends string> {
  options: T[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  const c = useThemeTokens();

  return (
    <View style={[styles.container, { borderColor: c.borderStrong }]}>
      {options.map((opt, i) => {
        const isActive = value === opt;
        const isLast = i === options.length - 1;
        return (
          <Pressable
            key={opt}
            onPress={() => onChange(opt)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: isActive
                  ? c.text
                  : pressed
                  ? c.hover
                  : 'transparent',
                borderRightWidth: isLast ? 0 : 1,
                borderRightColor: c.borderStrong,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                {
                  color: isActive ? c.bg : c.text2,
                  fontFamily: FONTS.body,
                },
              ]}
            >
              {opt}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  option: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
