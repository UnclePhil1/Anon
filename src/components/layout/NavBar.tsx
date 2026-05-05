import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeTokens } from '../../theme/useThemeTokens';
import { FONTS } from '../../tokens/colors';
import type { Screen } from '../../types';

const NAV_ITEMS: { id: Screen; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'pay', label: 'Pay' },
  { id: 'payroll', label: 'Payroll' },
];

interface NavBarProps {
  active: Screen;
  onNavigate: (screen: Screen) => void;
}

export function NavBar({ active, onNavigate }: NavBarProps) {
  const insets = useSafeAreaInsets();
  const c = useThemeTokens();

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom: insets.bottom,
          borderTopColor: c.text,
          backgroundColor: c.bg,
        },
      ]}
    >
      {NAV_ITEMS.map((item, i) => {
        const isActive = active === item.id;
        const isLast = i === NAV_ITEMS.length - 1;
        return (
          <Pressable
            key={item.id}
            onPress={() => onNavigate(item.id)}
            style={({ pressed }) => [
              styles.tab,
              {
                backgroundColor: isActive
                  ? c.text
                  : pressed
                  ? c.hover
                  : 'transparent',
                borderRightWidth: isLast ? 0 : 1.5,
                borderRightColor: c.border,
              },
            ]}
          >
            <Text
              style={[
                styles.tabLabel,
                {
                  color: isActive ? c.bg : c.text2,
                  fontFamily: FONTS.body,
                },
              ]}
            >
              {item.label}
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
    borderTopWidth: 2,
    zIndex: 50,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
