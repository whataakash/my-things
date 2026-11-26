import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getDatabase } from './src/db/database';
import { getSettings } from './src/db/settingsRepository';
import AppNavigator from './src/navigation/AppNavigator';
import OnboardingScreen from './src/screens/OnboardingScreen';
import { setupNotifications } from './src/services/notificationService';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { darkColors, lightColors, radius, spacing, typography } from './src/theme/theme';

function MainApp({ needsOnboarding, onOnboardingComplete }) {
  const { themeMode } = useTheme();
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
        {needsOnboarding ? (
          <OnboardingScreen onComplete={onOnboardingComplete} />
        ) : (
          <AppNavigator />
        )}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [initialMode, setInitialMode] = useState('light');
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        await getDatabase();
        const [settingsResult] = await Promise.allSettled([
          getSettings(),
          setupNotifications(),
          new Promise((resolve) => setTimeout(resolve, 1100)),
        ]);
        if (mounted && settingsResult.status === 'fulfilled') {
          setInitialMode(settingsResult.value.themeMode || 'light');
          setNeedsOnboarding(!settingsResult.value.onboardingCompleted);
        }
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
    const splashColors = initialMode === 'dark' ? darkColors : lightColors;
    return (
      <View style={[styles.splash, { backgroundColor: splashColors.surface }]}>
        <StatusBar style={initialMode === 'dark' ? 'light' : 'dark'} />
        <Image
          source={require('./assets/logo-mythings.jpg')}
          style={styles.splashLogo}
          resizeMode="contain"
        />
        <Text style={[styles.splashTitle, { color: splashColors.primary }]}>My Things</Text>
        <Text style={[styles.splashSubtitle, { color: splashColors.onSurfaceVariant }]}>
          Your offline warranty &amp; invoice vault
        </Text>
      </View>
    );
  }

  return (
    <ThemeProvider initialMode={initialMode}>
      <MainApp
        needsOnboarding={needsOnboarding}
        onOnboardingComplete={() => setNeedsOnboarding(false)}
      />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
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
  },
  splashSubtitle: {
    ...typography.bodySm,
    marginTop: spacing.xs,
  },
});
