import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { BadgeCheck } from 'lucide-react-native';
import { useTheme } from '@/lib/theme/ThemeProvider';

export function Avatar({
  uri,
  name,
  size = 36,
  showVerified,
}: {
  uri: string;
  name: string;
  size?: number;
  showVerified?: boolean;
}) {
  const { colors } = useTheme();
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  return (
    <View style={{ width: size, height: size }}>
      <Image
        source={{ uri }}
        style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={120}
      />
      {showVerified ? (
        <BadgeCheck
          size={size * 0.42}
          color={colors.accent}
          fill={colors.accent}
          strokeWidth={2}
          style={styles.verified}
        />
      ) : null}
      <View
        pointerEvents="none"
        style={[styles.fallback, { width: size, height: size, borderRadius: size / 2 }]}
      >
        <Text style={{ color: colors.textMuted, fontSize: size * 0.4, fontWeight: '700' }}>
          {initial}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: 'transparent',
  },
  fallback: {
    position: 'absolute',
    left: 0,
    top: 0,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0,
  },
  verified: {
    position: 'absolute',
    right: -2,
    bottom: -2,
  },
});
