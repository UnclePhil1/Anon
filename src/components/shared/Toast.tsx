import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { useVeilStore } from '../../store/useVeilStore';
import { FONTS } from '../../tokens/colors';

export function Toast() {
  const { toast } = useVeilStore();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    if (toast.visible) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 280,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 20,
          duration: 280,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [toast.visible, opacity, translateY]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.container,
        { opacity, transform: [{ translateY }] },
      ]}
    >
      <Text style={styles.text}>{toast.message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 56,
    alignSelf: 'center',
    backgroundColor: '#f79e07',
    paddingHorizontal: 24,
    paddingVertical: 12,
    zIndex: 999,
  },
  text: {
    color: '#0a0a0a',
    fontFamily: FONTS.heading,
    fontSize: 16,
    letterSpacing: 1,
  },
});
