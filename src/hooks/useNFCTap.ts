import { useCallback, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { HCESession, NFCTagType4, NFCTagType4NDEFContentType } from 'react-native-hce';

export function useNFCTap() {
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastReadAt, setLastReadAt] = useState<number | null>(null);

  const isExpoGo = Constants.executionEnvironment === 'storeClient';

  const startTapFlow = useCallback(async (paymentUri: string) => {
    if (Platform.OS !== 'android') {
      setError('NFC Tap to Pay is currently Android-only.');
      return false;
    }
    if (isExpoGo) {
      setError('NFC HCE requires an Android development build (not Expo Go).');
      return false;
    }

    setBusy(true);
    setError(null);
    try {
      const session = await HCESession.getInstance();
      const tag = new NFCTagType4({
        type: NFCTagType4NDEFContentType.URL,
        content: paymentUri,
        writable: false,
      });

      session.setApplication(tag);
      session.on(HCESession.Events.HCE_STATE_READ, () => {
        setLastReadAt(Date.now());
      });
      await session.setEnabled(true);
      setEnabled(true);
      return true;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'NFC HCE session failed';
      setError(message);
      return false;
    } finally {
      setBusy(false);
    }
  }, [isExpoGo]);

  const stopTapFlow = useCallback(async () => {
    setEnabled(false);
    try {
      const session = await HCESession.getInstance();
      await session.setEnabled(false);
    } catch {
      // no-op
    }
  }, []);

  return useMemo(
    () => ({
      enabled,
      busy,
      error,
      lastReadAt,
      startTapFlow,
      stopTapFlow,
    }),
    [enabled, busy, error, lastReadAt, startTapFlow, stopTapFlow]
  );
}
