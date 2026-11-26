import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAllProducts, updateProduct } from '../db/productRepository';
import { DEFAULT_SETTINGS, getSettings, saveSettings } from '../db/settingsRepository';
import { scheduleWarrantyNotifications } from '../services/notificationService';
import { colors, radius, spacing, typography } from '../theme/theme';

function SettingToggle({ label, value, onValueChange, disabled = false }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, disabled && styles.disabled]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: colors.surfaceHighest, true: colors.primaryContainer }}
        thumbColor={value ? colors.primary : colors.onSurfaceVariant}
      />
    </View>
  );
}

export default function SettingsScreen() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    getSettings().then(setSettings);
  }, []);

  async function toggleSetting(key, nextValue) {
    const updated = { ...settings, [key]: nextValue };
    setSettings(updated);
    await saveSettings(updated);

    const products = await getAllProducts();
    for (const product of products) {
      const ids = await scheduleWarrantyNotifications(product, updated);
      await updateProduct(product.id, { ...product, notification_ids: ids });
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={typography.headline}>Settings</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Warranty Notifications</Text>
          <SettingToggle
            label="Enable Warranty Reminders"
            value={settings.notificationsEnabled}
            onValueChange={(v) => toggleSetting('notificationsEnabled', v)}
          />
          <SettingToggle
            label="30 days before expiry"
            value={settings.remind30Days}
            disabled={!settings.notificationsEnabled}
            onValueChange={(v) => toggleSetting('remind30Days', v)}
          />
          <SettingToggle
            label="7 days before expiry"
            value={settings.remind7Days}
            disabled={!settings.notificationsEnabled}
            onValueChange={(v) => toggleSetting('remind7Days', v)}
          />
          <SettingToggle
            label="1 day before expiry"
            value={settings.remind1Day}
            disabled={!settings.notificationsEnabled}
            onValueChange={(v) => toggleSetting('remind1Day', v)}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Local Data &amp; Privacy</Text>
          <Text style={styles.infoText}>
            My Things works 100% offline. Your products and warranty dates are stored in a local SQLite database, and invoices are saved privately inside the app&apos;s device storage. Nothing is ever uploaded.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>App Information</Text>
          <Text style={styles.infoText}>My Things • Version 1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  scroll: { padding: spacing.md, paddingBottom: spacing.xl },
  card: {
    backgroundColor: colors.surfaceLowest,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.surfaceContainer,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  sectionTitle: { ...typography.titleMd, marginBottom: spacing.sm },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  rowLabel: { ...typography.bodyMd, color: colors.onSurface },
  disabled: { opacity: 0.45 },
  infoText: { ...typography.bodyMd, lineHeight: 20 },
});
