import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { saveSettings } from '../db/settingsRepository';
import { formatDirectoryLabel, pickStorageDirectory } from '../services/invoiceStorage';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing, typography } from '../theme/theme';

export default function OnboardingScreen({ onComplete }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [name, setName] = useState('');
  const [folderUri, setFolderUri] = useState('');
  const [saving, setSaving] = useState(false);

  async function handlePickFolder() {
    try {
      const uri = await pickStorageDirectory();
      if (uri) setFolderUri(uri);
    } catch (err) {
      Alert.alert('Folder Error', err.message || 'Could not select folder.');
    }
  }

  async function handleContinue() {
    if (!name.trim()) {
      Alert.alert('Your Name', 'Please enter your name to get started.');
      return;
    }
    setSaving(true);
    try {
      await saveSettings({
        userName: name.trim(),
        storageDirectoryUri: folderUri,
        onboardingCompleted: true,
      });
      onComplete();
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Image
          source={require('../../assets/logo-mythings.jpg')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>Welcome to My Things</Text>
        <Text style={styles.subtitle}>
          Your offline vault for purchase invoices and product warranties.
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>What should we call you?</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            placeholderTextColor={colors.onSurfaceVariant}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <Text style={[styles.label, { marginTop: spacing.md }]}>
            Storage Folder (my-things)
          </Text>
          <Text style={styles.hint}>
            Select your phone&apos;s internal storage root to create a &quot;my-things&quot; folder, or keep the default private app folder.
          </Text>
          <Text style={styles.folderValue}>
            {folderUri ? formatDirectoryLabel(folderUri) : 'Default (my-things in app storage)'}
          </Text>
          <TouchableOpacity style={styles.folderBtn} onPress={handlePickFolder}>
            <Ionicons name="folder-open-outline" size={18} color={colors.onPrimaryContainer} />
            <Text style={styles.folderBtnText}>
              {folderUri ? 'Change Folder' : 'Create in Internal Storage'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.primaryBtn, saving && styles.disabled]}
          onPress={handleContinue}
          disabled={saving}
        >
          <Text style={styles.primaryBtnText}>
            {saving ? 'Setting up...' : 'Get Started'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.surface },
    scroll: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: spacing.lg,
    },
    logo: {
      width: 110,
      height: 88,
      borderRadius: radius.lg,
      alignSelf: 'center',
      marginBottom: spacing.md,
    },
    title: {
      ...typography.headline,
      color: colors.onSurface,
      textAlign: 'center',
    },
    subtitle: {
      ...typography.bodyMd,
      color: colors.onSurfaceVariant,
      textAlign: 'center',
      marginTop: spacing.xs,
      marginBottom: spacing.lg,
    },
    card: {
      backgroundColor: colors.surfaceLowest,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.surfaceContainer,
      padding: spacing.md,
      marginBottom: spacing.lg,
    },
    label: {
      ...typography.labelMd,
      color: colors.onSurface,
      marginBottom: spacing.xs,
    },
    input: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.surfaceHighest,
      borderRadius: radius.md,
      paddingHorizontal: 12,
      height: 46,
      color: colors.onSurface,
      fontSize: 15,
    },
    hint: {
      ...typography.bodySm,
      color: colors.onSurfaceVariant,
      marginBottom: spacing.xs,
      lineHeight: 17,
    },
    folderValue: {
      ...typography.titleSm,
      color: colors.primary,
      marginBottom: spacing.sm,
    },
    folderBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: colors.primaryContainer,
      borderRadius: radius.full,
      paddingVertical: 11,
    },
    folderBtnText: {
      color: colors.onPrimaryContainer,
      fontWeight: '600',
      fontSize: 14,
    },
    primaryBtn: {
      backgroundColor: colors.primary,
      borderRadius: radius.full,
      paddingVertical: 15,
      alignItems: 'center',
    },
    disabled: { opacity: 0.6 },
    primaryBtnText: {
      color: colors.onPrimary,
      fontSize: 15,
      fontWeight: '600',
    },
  });
