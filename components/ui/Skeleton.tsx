import React, { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { useTheme } from '@/lib/theme/ThemeProvider';

const useNative = Platform.OS !== 'web';

export function Skeleton({ height, width, radius = 8, style }: {
  height: number;
  width?: number | `${number}%`;
  radius?: number;
  style?: object;
}) {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 700,
          useNativeDriver: useNative,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 700,
          useNativeDriver: useNative,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        { height, width, borderRadius: radius, backgroundColor: colors.skeleton, opacity },
        style,
      ]}
    />
  );
}

export function VideoCardSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={styles.card}>
      <Skeleton height={0} width="100%" radius={14} style={{ aspectRatio: 16 / 9 }} />
      <View style={styles.row}>
        <Skeleton height={36} width={36} radius={18} />
        <View style={styles.meta}>
          <Skeleton height={12} width="72%" />
          <Skeleton height={10} width="45%" style={{ marginTop: 8 }} />
        </View>
      </View>
      <View style={[styles.line, { backgroundColor: colors.skeleton }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 22,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  meta: {
    flex: 1,
    marginLeft: 12,
  },
  line: {
    height: 12,
    width: '55%',
    borderRadius: 6,
    marginTop: 12,
  },
});
