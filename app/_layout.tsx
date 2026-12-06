import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { ThemeProvider, useTheme } from '@/lib/theme/ThemeProvider';
import { SettingsProvider, useSettings } from '@/lib/settings/SettingsProvider';
import { LibraryProvider } from '@/lib/library/LibraryProvider';
import { PlaybackProvider } from '@/lib/player/PlaybackProvider';
import { PlayerHost } from '@/components/player/PlayerHost';
import { installWebAutoplayGuard } from '@/lib/utils/webAutoplay';

function AppShell() {
  const { isDark, colors } = useTheme();
  const { settings } = useSettings();

  return (
    <View style={styles.shell}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: settings.reduceMotion ? 'none' : 'default',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="watch/[id]"
          options={{ animation: settings.reduceMotion ? 'none' : 'slide_from_bottom' }}
        />
        <Stack.Screen name="+not-found" />
      </Stack>

      {/* The single video element of the app. It stays mounted across route
          changes so background and mini player playback keep working. */}
      <PlayerHost />

      <StatusBar style={isDark ? 'light' : 'dark'} />
    </View>
  );
}

export default function RootLayout() {
  useFrameworkReady();

  useEffect(() => installWebAutoplayGuard(), []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <ThemeProvider>
        <SettingsProvider>
          <LibraryProvider>
            <PlaybackProvider>
              <AppShell />
            </PlaybackProvider>
          </LibraryProvider>
        </SettingsProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  shell: {
    flex: 1,
  },
});
