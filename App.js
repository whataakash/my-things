import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getDatabase } from './src/db/database';
import AppNavigator from './src/navigation/AppNavigator';
import { setupNotifications } from './src/services/notificationService';
import { colors, radius, spacing, typography } from './src/theme/theme';

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        await Promise.allSettled([
          getDatabase(),
          setupNotifications(),
          new Promise((resolve) => setTimeout(resolve, 1100)),
        ]);
      } finally {
        if (mounted) setReady(true);
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, []);

  if (!ready) {
    return (
      <View style={styles.splash}>
        <StatusBar style="dark" />
        <Image
          source={require('./assets/logo-mythings.jpg')}
          style={styles.splashLogo}
          resizeMode="contain"
        />
        <Text style={styles.splashTitle}>My Things</Text>
        <Text style={styles.splashSubtitle}>Your offline warranty &amp; invoice vault</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  splashLogo: {
    width: 140,
    height: 110,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
  },
  splashTitle: {
    ...typography.headline,
    color: colors.primary,
  },
  splashSubtitle: {
    ...typography.bodySm,
    marginTop: spacing.xs,
  },
});
