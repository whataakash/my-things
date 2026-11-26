import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import EmptyState from '../components/EmptyState';
import FloatingAddButton from '../components/FloatingAddButton';
import ProductCard from '../components/ProductCard';
import { getAllProducts } from '../db/productRepository';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing, typography } from '../theme/theme';
import { CATEGORIES, getDaysRemaining } from '../utils/warranty';

const SORT_OPTIONS = [
  { key: 'newest', label: 'Newest' },
  { key: 'oldest', label: 'Oldest' },
  { key: 'expiry', label: 'Expiry Soonest' },
  { key: 'name', label: 'Name A–Z' },
];

export default function ProductsScreen({ navigation, route }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortIndex, setSortIndex] = useState(0);

  useEffect(() => {
    if (route.params?.category) {
      setSelectedCategory(route.params.category);
    }
  }, [route.params?.category]);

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

  const currentSort = SORT_OPTIONS[sortIndex];

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = products.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!query) return true;
      return (
        item.name?.toLowerCase().includes(query) ||
        item.brand?.toLowerCase().includes(query) ||
        item.model_number?.toLowerCase().includes(query)
      );
    });

    return [...list].sort((a, b) => {
      if (currentSort.key === 'oldest') {
        return a.created_at.localeCompare(b.created_at);
      }
      if (currentSort.key === 'name') {
        return (a.name || '').localeCompare(b.name || '');
      }
      if (currentSort.key === 'expiry') {
        const da = getDaysRemaining(a.warranty_expiry_date) ?? 999999;
        const db = getDaysRemaining(b.warranty_expiry_date) ?? 999999;
        return da - db;
      }
      return b.created_at.localeCompare(a.created_at);
    });
  }, [products, search, selectedCategory, currentSort.key]);

  const filterChips = ['All', ...CATEGORIES];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headline}>My Products</Text>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={colors.onSurfaceVariant} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search name, brand, or model..."
            placeholderTextColor={colors.onSurfaceVariant}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {filterChips.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.toolbar}>
          <Text style={styles.countText}>
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
          </Text>
          <TouchableOpacity
            style={styles.sortBtn}
            onPress={() => setSortIndex((i) => (i + 1) % SORT_OPTIONS.length)}
          >
            <Ionicons name="swap-vertical-outline" size={15} color={colors.primary} />
            <Text style={styles.sortText}>{currentSort.label}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loader} color={colors.primary} />
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={() =>
                navigation.navigate('ProductDetails', { productId: item.id })
              }
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="cube-outline"
              title={products.length === 0 ? 'No things recorded yet' : 'No matching products'}
              subtitle={
                products.length === 0
                  ? 'Tap + to add your first purchase and attach its invoice.'
                  : 'Try clearing your search or changing the category filter.'
              }
            />
          }
        />
      )}

      <FloatingAddButton onPress={() => navigation.navigate('AddProduct')} />
    </SafeAreaView>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.surface },
    header: { paddingHorizontal: spacing.md, paddingTop: spacing.md },
    headline: { ...typography.headline, color: colors.onSurface },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surfaceContainer,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      height: 44,
      marginTop: spacing.md,
      gap: spacing.sm,
    },
    searchInput: {
      flex: 1,
      color: colors.onSurface,
      fontSize: 14,
    },
    chipRow: {
      gap: spacing.sm,
      paddingVertical: spacing.sm,
    },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: colors.surfaceHighest,
      backgroundColor: colors.surface,
    },
    chipActive: {
      backgroundColor: colors.secondaryContainer,
      borderColor: colors.secondaryContainer,
    },
    chipText: {
      fontSize: 12,
      fontWeight: '500',
      color: colors.onSurfaceVariant,
    },
    chipTextActive: {
      color: colors.onSecondaryContainer,
    },
    toolbar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingBottom: spacing.sm,
    },
    countText: {
      ...typography.bodySm,
      color: colors.onSurfaceVariant,
    },
    sortBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingVertical: 4,
      paddingHorizontal: 8,
    },
    sortText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.primary,
    },
    listContent: {
      paddingHorizontal: spacing.md,
      paddingBottom: 96,
    },
    loader: { marginTop: spacing.xl },
  });
