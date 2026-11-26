import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing, typography } from '../theme/theme';

export default function EmptyState({ icon = 'cube-outline', title, subtitle }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.box}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={28} color={colors.onSurfaceVariant} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    box: {
      backgroundColor: colors.surfaceDim,
      borderRadius: radius.lg,
      padding: spacing.lg,
      alignItems: 'center',
      marginVertical: spacing.md,
    },
    iconWrap: {
      width: 52,
      height: 52,
      borderRadius: radius.md,
      backgroundColor: colors.surfaceContainer,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.sm,
    },
    title: {
      ...typography.titleMd,
      color: colors.onSurface,
      textAlign: 'center',
      marginBottom: spacing.xs,
    },
    subtitle: {
      ...typography.bodySm,
      color: colors.onSurfaceVariant,
      textAlign: 'center',
      lineHeight: 18,
    },
  });
