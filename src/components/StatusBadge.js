import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing } from '../theme/theme';

export default function StatusBadge({ status = 'active', label }) {
  const { colors } = useTheme();

  const palette = {
    active: { bg: colors.activeBg, text: colors.activeText },
    expiring: { bg: colors.warningBg, text: colors.warningText },
    expired: { bg: colors.expiredBg, text: colors.expiredText },
  }[status] || { bg: colors.activeBg, text: colors.activeText };

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.text, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
  },
});
