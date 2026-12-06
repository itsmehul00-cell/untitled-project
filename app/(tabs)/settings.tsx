import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { clearVideoCacheAsync, getCurrentVideoCacheSize, setVideoCacheSizeAsync } from 'expo-video';
import { NetworkStateType, useNetworkState } from 'expo-network';
import {
  Database,
  HardDrive,
  Info,
  Moon,
  Paintbrush,
  Play,
  Sun,
  SunMoon,
  Zap,
} from 'lucide-react-native';
import { useTheme } from '@/lib/theme/ThemeProvider';
import { ThemePreference } from '@/lib/theme/theme';
import { useSettings } from '@/lib/settings/SettingsProvider';
import { usePlayback } from '@/lib/player/PlaybackProvider';
import { formatBytes } from '@/lib/utils/format';
import { Chip } from '@/components/ui/Chip';

const CACHE_OPTIONS = [64, 128, 256, 512];

export default function SettingsScreen() {
  const { colors, preference, setPreference, isDark } = useTheme();
  const { settings, update } = useSettings();
  const { close, current } = usePlayback();

  const network = useNetworkState();
  const [cacheBytes, setCacheBytes] = useState(0);
  const [cacheNote, setCacheNote] = useState<string | null>(null);

  const refreshCache = useCallback(() => {
    try {
      setCacheBytes(getCurrentVideoCacheSize());
    } catch {
      setCacheBytes(0);
    }
  }, []);

  useEffect(() => {
    refreshCache();
  }, [refreshCache]);

  const applyCacheLimit = async (mb: number) => {
    update({ cacheLimitMb: mb });
    setCacheNote(null);
    try {
      await setVideoCacheSizeAsync(mb * 1024 * 1024);
      setCacheNote(`Cache limit set to ${mb} MB`);
    } catch {
      setCacheNote('The cache limit applies the next time the app starts.');
    }
  };

  const clearCache = async () => {
    try {
      await clearVideoCacheAsync();
      refreshCache();
      setCacheNote('Video cache cleared');
    } catch {
      setCacheNote('Stop playback first, then clear the cache.');
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

        <Section icon={Paintbrush} title="Appearance" colors={colors}>
          <View style={styles.themeRow}>
            <ThemeOption
              icon={SunMoon}
              label="System"
              active={preference === 'system'}
              onPress={() => setPreference('system')}
              colors={colors}
            />
            <ThemeOption
              icon={Sun}
              label="Light"
              active={preference === 'light'}
              onPress={() => setPreference('light')}
              colors={colors}
            />
            <ThemeOption
              icon={Moon}
              label="Dark"
              active={preference === 'dark'}
              onPress={() => setPreference('dark')}
              colors={colors}
            />
          </View>
          <Text style={[styles.hint, { color: colors.textFaint }]}>
            Currently rendering the {isDark ? 'dark' : 'light'} theme.
          </Text>
        </Section>

        <Section icon={Play} title="Playback" colors={colors}>
          <ToggleRow
            label="Autoplay the next video"
            hint="Continue with the next item when a video finishes"
            value={settings.autoplayNext}
            onChange={(value) => update({ autoplayNext: value })}
            colors={colors}
          />
          <ToggleRow
            label="Start in audio-only mode"
            hint="Skip video rendering and save data when a video opens"
            value={settings.defaultAudioOnly}
            onChange={(value) => update({ defaultAudioOnly: value })}
            colors={colors}
          />
          <ToggleRow
            label="Audio-only in the background"
            hint="Drop to the audio rendition when the app leaves the foreground"
            value={settings.autoAudioOnlyInBackground}
            onChange={(value) => update({ autoAudioOnlyInBackground: value })}
            colors={colors}
          />
          <ToggleRow
            label="Data saver"
            hint="Prefer the lowest quality rendition when playing"
            value={settings.dataSaver}
            onChange={(value) => update({ dataSaver: value })}
            colors={colors}
          />
          <ToggleRow
            label="Reduce motion"
            hint="Minimise transitions and animations to save battery"
            value={settings.reduceMotion}
            onChange={(value) => update({ reduceMotion: value })}
            colors={colors}
          />
          {current ? (
            <Pressable
              onPress={close}
              style={[styles.dangerButton, { borderColor: colors.border }]}
              accessibilityRole="button"
            >
              <Text style={[styles.dangerText, { color: colors.danger }]}>
                Stop playback and release the media session
              </Text>
            </Pressable>
          ) : null}
        </Section>

        <Section icon={HardDrive} title="Storage" colors={colors}>
          <View style={styles.storageRow}>
            <View style={styles.storageIcon}>
              <Database color={colors.textMuted} size={16} />
            </View>
            <View style={styles.storageText}>
              <Text style={[styles.rowLabel, { color: colors.text }]}>Video cache</Text>
              <Text style={[styles.hint, { color: colors.textFaint }]}>
                {cacheBytes ? `${formatBytes(cacheBytes)} used` : 'Nothing cached yet'}
              </Text>
            </View>
            <Pressable
              onPress={clearCache}
              accessibilityRole="button"
              style={[styles.smallButton, { backgroundColor: colors.surface }]}
            >
              <Text style={[styles.smallButtonText, { color: colors.text }]}>Clear</Text>
            </Pressable>
          </View>

          <Text style={[styles.rowLabel, { color: colors.text, marginTop: 18 }]}>Cache limit</Text>
          <View style={styles.cacheRow}>
            {CACHE_OPTIONS.map((mb) => (
              <Chip
                key={mb}
                label={`${mb} MB`}
                compact
                selected={settings.cacheLimitMb === mb}
                onPress={() => void applyCacheLimit(mb)}
              />
            ))}
          </View>
          {cacheNote ? (
            <Text style={[styles.hint, { color: colors.textMuted, marginTop: 10 }]}>
              {cacheNote}
            </Text>
          ) : null}
        </Section>

        <Section icon={Zap} title="Network" colors={colors}>
          <View style={styles.storageRow}>
            <View style={styles.storageIcon}>
              <Zap color={colors.textMuted} size={16} />
            </View>
            <View style={styles.storageText}>
              <Text style={[styles.rowLabel, { color: colors.text }]}>
                {network.isConnected ? 'Connected' : 'Offline'}
              </Text>
              <Text style={[styles.hint, { color: colors.textFaint }]}>
                {network.type === NetworkStateType.CELLULAR
                  ? 'Cellular connection — data saver quality is applied automatically'
                  : network.type === NetworkStateType.WIFI
                    ? 'Wi-Fi connection — full quality renditions are available'
                    : 'Connection type unknown'}
              </Text>
            </View>
          </View>
        </Section>

        <Section icon={Zap} title="Developer" colors={colors}>
          <ToggleRow
            label="Simulate a network failure"
            hint="Use this to preview the offline and error states"
            value={settings.simulateOffline}
            onChange={(value) => update({ simulateOffline: value })}
            colors={colors}
          />
        </Section>

        <Section icon={Info} title="About" colors={colors}>
          <Text style={[styles.aboutText, { color: colors.textMuted }]}>
            Luma is a lightweight video player demo. Playback runs through a single native engine
            that keeps a foreground media session alive, so audio continues when the app is
            backgrounded or the screen is locked. The lock screen and notification shade show the
            standard transport controls for the current item.
          </Text>
          <Text style={[styles.aboutText, { color: colors.textFaint }]}>Version 1.0.0</Text>
        </Section>
      </ScrollView>
    </View>
  );
}

function Section({
  icon: Icon,
  title,
  children,
  colors,
}: {
  icon: React.ComponentType<{ color?: string; size?: number }>;
  title: string;
  children: React.ReactNode;
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  return (
    <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.sectionTitleRow}>
        <Icon color={colors.textMuted} size={16} />
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function ThemeOption({
  icon: Icon,
  label,
  active,
  onPress,
  colors,
}: {
  icon: React.ComponentType<{ color?: string; size?: number }>;
  label: string;
  active: boolean;
  onPress: () => void;
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[
        styles.themeOption,
        {
          backgroundColor: active ? colors.text : colors.bg,
          borderColor: active ? colors.text : colors.border,
        },
      ]}
    >
      <Icon color={active ? colors.bg : colors.textMuted} size={16} />
      <Text
        style={[
          styles.themeOptionText,
          { color: active ? colors.bg : colors.textMuted },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function ToggleRow({
  label,
  hint,
  value,
  onChange,
  colors,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleText}>
        <Text style={[styles.rowLabel, { color: colors.text }]}>{label}</Text>
        {hint ? <Text style={[styles.hint, { color: colors.textFaint }]}>{hint}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.border, true: colors.accent }}
        thumbColor="#fff"
        accessibilityLabel={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 18,
  },
  section: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginLeft: 8,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeOption: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderWidth: StyleSheet.hairlineWidth,
  },
  themeOptionText: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  hint: {
    fontSize: 11.5,
    marginTop: 4,
    lineHeight: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  toggleText: {
    flex: 1,
    marginRight: 14,
  },
  rowLabel: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  dangerButton: {
    marginTop: 14,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  dangerText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  storageRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  storageIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storageText: {
    flex: 1,
    marginLeft: 12,
  },
  smallButton: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  cacheRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  aboutText: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 10,
  },
});
