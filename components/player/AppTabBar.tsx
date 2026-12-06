import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BottomTabBar, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { MiniPlayer } from './MiniPlayer';
import { useTheme } from '@/lib/theme/ThemeProvider';

export function AppTabBar(props: BottomTabBarProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <MiniPlayer />
      <BottomTabBar {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
  },
});
