import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAllProducts, updateProduct } from '../db/productRepository';
import { DEFAULT_SETTINGS, getSettings, saveSettings } from '../db/settingsRepository';
import { formatDirectoryLabel, pickStorageDirectory } from '../services/invoiceStorage';
import { scheduleWarrantyNotifications } from '../services/notificationService';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing, typography } from '../theme/theme';

function SettingToggle({ label, value, onValueChange, disabled = false, colors, styles }) {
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
  const { themeMode, colors, setThemeMode } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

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

  async function handleChooseFolder() {
    try {
      const uri = await pickStorageDirectory();
      if (!uri) return;
      const updated = { ...settings, storageDirectoryUri: uri };
      setSettings(updated);
      await saveSettings(updated);
    } catch (err) {
      Alert.alert('Folder Error', err.message || 'Could not select folder.');
    }
  }

  async function handleResetFolder() {
    const updated = { ...settings, storageDirectoryUri: '' };
    setSettings(updated);
    await saveSettings(updated);
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.headline}>Settings</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          <View style={styles.modeRow}>
            {['light', 'dark'].map((mode) => {
              const active = themeMode === mode;
              return (
                <TouchableOpacity
                  key={mode}
                  style={[styles.modeBtn, active && styles.modeBtnActive]}
                  onPress={() => setThemeMode(mode)}
                >
                  <Ionicons
                    name={mode === 'light' ? 'sunny-outline' : 'moon-outline'}
                    size={16}
                    color={active ? colors.onSecondaryContainer : colors.onSurfaceVariant}
                  />
                  <Text style={[styles.modeText, active && styles.modeTextActive]}>
                    {mode === 'light' ? 'Light' : 'Dark'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Warranty Notifications</Text>
          <SettingToggle
            label="Enable Warranty Reminders"
            value={settings.notificationsEnabled}
            onValueChange={(v) => toggleSetting('notificationsEnabled', v)}
            colors={colors}
            styles={styles}
          />
          <SettingToggle
            label="30 days before expiry"
            value={settings.remind30Days}
            disabled={!settings.notificationsEnabled}
            onValueChange={(v) => toggleSetting('remind30Days', v)}
            colors={colors}
            styles={styles}
          />
          <SettingToggle
            label="7 days before expiry"
            value={settings.remind7Days}
            disabled={!settings.notificationsEnabled}
            onValueChange={(v) => toggleSetting('remind7Days', v)}
            colors={colors}
            styles={styles}
          />
          <SettingToggle
            label="1 day before expiry"
            value={settings.remind1Day}
            disabled={!settings.notificationsEnabled}
            onValueChange={(v) => toggleSetting('remind1Day', v)}
            colors={colors}
            styles={styles}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Storage Location</Text>
          <Text style={styles.folderLabel}>
            {formatDirectoryLabel(settings.storageDirectoryUri)}
          </Text>
          <Text style={styles.folderHint}>
            Android requires selecting or creating a folder (e.g. MyThings) in your internal storage once to grant access.
          </Text>
          <View style={styles.folderActions}>
            <TouchableOpacity style={styles.folderBtn} onPress={handleChooseFolder}>
              <Ionicons name="folder-open-outline" size={18} color={colors.onPrimaryContainer} />
              <Text style={styles.folderBtnText}>Choose Folder</Text>
            </TouchableOpacity>
            {settings.storageDirectoryUri ? (
              <TouchableOpacity style={styles.resetBtn} onPress={handleResetFolder}>
                <Text style={styles.resetBtnText}>Use Default</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Local Data &amp; Privacy</Text>
          <Text style={styles.infoText}>
            My Things works 100% offline. Your products and warranty dates are stored in a local SQLite database, and files are saved to your chosen device folder. Nothing is ever uploaded.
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

const createStyles = (colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.surface },
    scroll: { padding: spacing.md, paddingBottom: spacing.xl },
    headline: { ...typography.headline, color: colors.onSurface },
    card: {
      backgroundColor: colors.surfaceLowest,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.surfaceContainer,
      padding: spacing.md,
      marginTop: spacing.md,
    },
    sectionTitle: { ...typography.titleMd, color: colors.onSurface, marginBottom: spacing.sm },
    modeRow: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    modeBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 10,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: colors.surfaceHighest,
    },
    modeBtnActive: {
      backgroundColor: colors.secondaryContainer,
      borderColor: colors.secondaryContainer,
    },
    modeText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.onSurfaceVariant,
    },
    modeTextActive: {
      color: colors.onSecondaryContainer,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 6,
    },
    rowLabel: { ...typography.bodyMd, color: colors.onSurface },
    disabled: { opacity: 0.45 },
    folderLabel: {
      ...typography.bodyMd,
      color: colors.onSurface,
      marginBottom: 4,
    },
    folderHint: {
      ...typography.bodySm,
      color: colors.onSurfaceVariant,
      marginBottom: spacing.sm,
    },
    folderActions: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    folderBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: colors.primaryContainer,
      borderRadius: radius.full,
      paddingVertical: 10,
    },
    folderBtnText: {
      color: colors.onPrimaryContainer,
      fontWeight: '600',
      fontSize: 14,
    },
    resetBtn: {
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: colors.surfaceHighest,
    },
    resetBtnText: {
      color: colors.onSurfaceVariant,
      fontWeight: '500',
      fontSize: 13,
    },
    infoText: { ...typography.bodyMd, color: colors.onSurfaceVariant, lineHeight: 20 },
  });
