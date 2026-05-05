import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useCallback, useEffect, useState } from 'react';
import * as Font from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import NfcManager from 'react-native-nfc-manager';
import { View } from 'react-native';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { VeilWalletProvider } from '../src/providers/WalletProvider';
import { Toast } from '../src/components/shared/Toast';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const router = useRouter();
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        await Font.loadAsync({
          BebasNeue: require('../assets/fonts/BebasNeue-Regular.ttf'),
          JetBrainsMono: require('../assets/fonts/JetBrainsMono-Regular.ttf'),
          'JetBrainsMono-Bold': require('../assets/fonts/JetBrainsMono-Bold.ttf'),
        });
        try {
          await NfcManager.start();
        } catch {
          // no-op on unsupported device
        }
      } finally {
        setFontsLoaded(true);
      }
    }
    prepare();
  }, []);

  useEffect(() => {
    let mounted = true;
    Linking.getInitialURL().then((url) => {
      if (!mounted || !url) return;
      const supported =
        url.startsWith('solana:') || url.startsWith('https://') || url.startsWith('http://');
      if (!supported) return;
      router.replace({ pathname: '/pay/confirm', params: { uri: url } });
    });
    const sub = Linking.addEventListener('url', ({ url }) => {
      const supported =
        url.startsWith('solana:') || url.startsWith('https://') || url.startsWith('http://');
      if (!supported) return;
      router.push({ pathname: '/pay/confirm', params: { uri: url } });
    });
    return () => {
      mounted = false;
      sub.remove();
    };
  }, [router]);

  const onLayout = useCallback(async () => {
    if (fontsLoaded) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1 }} onLayout={onLayout}>
        <ThemeProvider defaultTheme="dark">
          <VeilWalletProvider>
            <Stack screenOptions={{ headerShown: false }} />
            <Toast />
          </VeilWalletProvider>
        </ThemeProvider>
      </View>
    </SafeAreaProvider>
  );
}
