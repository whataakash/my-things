import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import EmptyState from '../components/EmptyState';
import ProductCard from '../components/ProductCard';
import { getAllProducts } from '../db/productRepository';
import { useTheme } from '../theme/ThemeContext';
import { spacing, typography } from '../theme/theme';
import { getDaysRemaining, getWarrantyStatus } from '../utils/warranty';

export default function WarrantiesScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      async function load() {
        try {
          const rows = await getAllProducts();
          if (active) setProducts(rows);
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

  const withExpiry = products.filter((p) => Boolean(p.warranty_expiry_date));
  const sortByDays = (a, b) =>
    (getDaysRemaining(a.warranty_expiry_date) ?? 0) -
    (getDaysRemaining(b.warranty_expiry_date) ?? 0);

  const expiring = withExpiry
    .filter((p) => getWarrantyStatus(p.warranty_expiry_date).status === 'expiring')
    .sort(sortByDays);
  const activeList = withExpiry
    .filter((p) => getWarrantyStatus(p.warranty_expiry_date).status === 'active')
    .sort(sortByDays);
  const expired = withExpiry
    .filter((p) => getWarrantyStatus(p.warranty_expiry_date).status === 'expired')
    .sort((a, b) => sortByDays(b, a));

  const sections = [
    { title: `Expiring Soon (${expiring.length})`, data: expiring },
    { title: `Active (${activeList.length})`, data: activeList },
    { title: `Expired (${expired.length})`, data: expired },
  ].filter((sec) => sec.data.length > 0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headline}>Warranties</Text>
        <Text style={styles.subtitle}>Live tracking based on today&apos;s date</Text>
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loader} color={colors.primary} />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section }) => (
            <Text style={styles.sectionTitle}>{section.title}</Text>
          )}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              showExpiryDate
              onPress={() =>
                navigation.navigate('ProductDetails', { productId: item.id })
              }
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="shield-checkmark-outline"
              title="No warranties tracked yet"
              subtitle="Add a product with a warranty duration to track its expiry here."
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.surface },
    header: { padding: spacing.md, paddingBottom: spacing.sm },
    headline: { ...typography.headline, color: colors.onSurface },
    subtitle: { ...typography.bodySm, color: colors.onSurfaceVariant, marginTop: 2 },
    listContent: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
    sectionTitle: {
      ...typography.titleMd,
      color: colors.onSurface,
      marginTop: spacing.md,
      marginBottom: spacing.sm,
    },
    loader: { marginTop: spacing.xl },
  });
