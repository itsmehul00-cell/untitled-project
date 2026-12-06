import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import { useTheme } from '@/lib/theme/ThemeProvider';

type StateProps = {
  icon: LucideIcon;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
};

export function ErrorState({ icon: Icon, title, message, actionLabel, onAction }: StateProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <View style={[styles.iconWrap, { backgroundColor: colors.surface }]}>
        <Icon color={colors.danger} size={30} strokeWidth={1.6} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text>
      {actionLabel ? (
        <Text
          accessibilityRole="button"
          onPress={onAction}
          style={[styles.action, { color: colors.accent, marginTop: 18 }]}
        >
          {actionLabel}
        </Text>
      ) : null}
    </View>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  message,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
}: StateProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.iconWrap, { backgroundColor: colors.surface }]}>
        <Icon color={colors.textMuted} size={30} strokeWidth={1.6} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text>
      {(actionLabel || secondaryLabel) && (
        <View style={styles.actions}>
          {actionLabel ? (
            <Text
              accessibilityRole="button"
              onPress={onAction}
              style={[styles.action, { color: colors.accent }]}
            >
              {actionLabel}
            </Text>
          ) : null}
          {secondaryLabel ? (
            <Text
              accessibilityRole="button"
              onPress={onSecondary}
              style={[styles.action, { color: colors.textMuted }]}
            >
              {secondaryLabel}
            </Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 18,
  },
  action: {
    fontSize: 14,
    fontWeight: '700',
  },
});
