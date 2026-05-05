import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { TopBar } from './TopBar';
import { NavBar } from './NavBar';
import { useThemeContext } from '../../theme/ThemeProvider';
import { useThemeTokens } from '../../theme/useThemeTokens';
import type { Screen } from '../../types';

const pathToScreen = (pathname: string): Screen => {
  if (pathname.startsWith('/payroll')) return 'payroll';
  if (pathname.startsWith('/pay')) return 'pay';
  return 'home';
};

export function RouteScaffold({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const c = useThemeTokens();
  const { resolvedTheme, setTheme } = useThemeContext();

  const active = pathToScreen(pathname);

  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      <TopBar onToggleTheme={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} />
      <View style={styles.content}>{children}</View>
      <NavBar
        active={active}
        onNavigate={(screen) => {
          if (screen === 'home') router.push('/');
          if (screen === 'pay') router.push('/pay/create');
          if (screen === 'payroll') router.push('/payroll');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
