import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import EmptyState from '../components/EmptyState';
import FloatingAddButton from '../components/FloatingAddButton';
import ProductCard from '../components/ProductCard';
import { getAllProducts } from '../db/productRepository';
import { getSettings } from '../db/settingsRepository';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing, typography } from '../theme/theme';
import { CATEGORIES, getWarrantyStatus } from '../utils/warranty';

const CATEGORY_ICONS = {
  Electronics: 'laptop-outline',
  Appliances: 'cafe-outline',
  Audio: 'headset-outline',
  Furniture: 'bed-outline',
  Home: 'home-outline',
  Other: 'cube-outline',
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [products, setProducts] = useState([]);
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      async function load() {
        try {
          setError('');
          const [rows, settings] = await Promise.all([getAllProducts(), getSettings()]);
          if (active) {
            setProducts(rows);
            setUserName(settings.userName || '');
          }
        } catch {
          if (active) setError('Could not load your products.');
        } finally {
          if (active) setLoading(false);
        }
      }
      load();
      return () => {
        active = false;
      };
    }, [])
  );

  const activeCount = products.filter(
    (p) => getWarrantyStatus(p.warranty_expiry_date).status === 'active'
  ).length;
  const expiringList = products.filter(
    (p) => getWarrantyStatus(p.warranty_expiry_date).status === 'expiring'
  );
  const recentList = products.slice(0, 4);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topBar}>
          <Image
            source={require('../../assets/logo-mythings.jpg')}
            style={styles.logo}
            resizeMode="contain"
          />
          <View>
            <Text style={styles.greeting}>
              {userName ? `${getGreeting()}, ${userName}` : getGreeting()}
            </Text>
            <Text style={styles.headline}>My Things</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{products.length}</Text>
            <Text style={styles.statLabel}>Total Items</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.activeText }]}>{activeCount}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.warningText }]}>
              {expiringList.length}
            </Text>
            <Text style={styles.statLabel}>Expiring Soon</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator style={styles.loader} color={colors.primary} />
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : products.length === 0 ? (
          <View>
            <EmptyState
              icon="cube-outline"
              title="Your vault is empty"
              subtitle="Add your first purchase to store its invoice and track warranty dates."
            />
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => navigation.navigate('AddProduct')}
            >
              <Text style={styles.primaryBtnText}>Add Your First Product</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Categories</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Things', { category: 'All' })}>
                  <Text style={styles.link}>See all ({products.length})</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.grid}>
                {CATEGORIES.map((cat) => {
                  const catItems = products.filter((p) => (p.category || 'Other') === cat);
                  const expiringInCat = catItems.filter(
                    (p) => getWarrantyStatus(p.warranty_expiry_date).status === 'expiring'
                  ).length;
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={styles.gridBox}
                      activeOpacity={0.75}
                      onPress={() => navigation.navigate('Things', { category: cat })}
                    >
                      <View style={styles.gridTop}>
                        <View style={styles.gridIconWrap}>
                          <Ionicons
                            name={CATEGORY_ICONS[cat] || 'cube-outline'}
                            size={20}
                            color={colors.primary}
                          />
                        </View>
                        {expiringInCat > 0 ? (
                          <View style={styles.warnDot} />
                        ) : null}
                      </View>
                      <Text style={styles.gridTitle}>{cat}</Text>
                      <Text style={styles.gridCount}>
                        {catItems.length} {catItems.length === 1 ? 'item' : 'items'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {expiringList.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Expiring Soon</Text>
                  <TouchableOpacity onPress={() => navigation.navigate('Warranties')}>
                    <Text style={styles.link}>View all</Text>
                  </TouchableOpacity>
                </View>
                {expiringList.slice(0, 3).map((item) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    showExpiryDate
                    onPress={() =>
                      navigation.navigate('ProductDetails', { productId: item.id })
                    }
                  />
                ))}
              </View>
            ) : null}

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recently Added</Text>
              </View>
              {recentList.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  onPress={() =>
                    navigation.navigate('ProductDetails', { productId: item.id })
                  }
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <FloatingAddButton onPress={() => navigation.navigate('AddProduct')} />
    </SafeAreaView>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.surface },
    scroll: { padding: spacing.md, paddingBottom: 96 },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    logo: {
      width: 44,
      height: 36,
      borderRadius: radius.sm,
    },
    greeting: { ...typography.bodyMd, color: colors.onSurfaceVariant, marginBottom: 2 },
    headline: { ...typography.headline, color: colors.onSurface },
    statsRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginTop: spacing.md,
      marginBottom: spacing.lg,
    },
    statCard: {
      flex: 1,
      backgroundColor: colors.surfaceLowest,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.surfaceContainer,
      padding: spacing.md,
    },
    statValue: {
      fontSize: 22,
      fontWeight: '700',
      color: colors.primary,
    },
    statLabel: {
      ...typography.bodySm,
      color: colors.onSurfaceVariant,
      marginTop: 2,
    },
    section: {
      marginBottom: spacing.lg,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    gridBox: {
      width: '48.5%',
      backgroundColor: colors.surfaceLowest,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.surfaceContainer,
      padding: spacing.md,
    },
    gridTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    gridIconWrap: {
      width: 38,
      height: 38,
      borderRadius: radius.md,
      backgroundColor: colors.surfaceContainer,
      alignItems: 'center',
      justifyContent: 'center',
    },
    warnDot: {
      width: 8,
      height: 8,
      borderRadius: radius.full,
      backgroundColor: colors.warningText,
    },
    gridTitle: {
      ...typography.titleMd,
      color: colors.onSurface,
    },
    gridCount: {
      ...typography.bodySm,
      color: colors.onSurfaceVariant,
      marginTop: 2,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    sectionTitle: {
      ...typography.titleLg,
      color: colors.onSurface,
    },
    link: {
      ...typography.labelMd,
      color: colors.primary,
    },
    primaryBtn: {
      backgroundColor: colors.primary,
      borderRadius: radius.full,
      paddingVertical: 14,
      alignItems: 'center',
    },
    primaryBtnText: {
      color: colors.onPrimary,
      fontWeight: '600',
      fontSize: 15,
    },
    loader: { marginTop: spacing.xl },
    errorText: { color: colors.error, textAlign: 'center', marginTop: spacing.lg },
  });
