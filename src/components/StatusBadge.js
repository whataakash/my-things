import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme/theme';

const BADGE_STYLES = {
  active: { bg: colors.activeBg, text: colors.activeText },
  expiring: { bg: colors.warningBg, text: colors.warningText },
  expired: { bg: colors.expiredBg, text: colors.expiredText },
};

export default function StatusBadge({ status = 'active', label }) {
  const palette = BADGE_STYLES[status] || BADGE_STYLES.active;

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
