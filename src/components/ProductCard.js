import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing, typography } from '../theme/theme';
import { formatDate, formatPrice, getWarrantyStatus } from '../utils/warranty';
import StatusBadge from './StatusBadge';

const CATEGORY_ICONS = {
  Electronics: 'laptop-outline',
  Appliances: 'cafe-outline',
  Audio: 'headset-outline',
  Furniture: 'bed-outline',
  Home: 'home-outline',
  Other: 'cube-outline',
};

export default function ProductCard({ product, onPress, showExpiryDate = false }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const warranty = getWarrantyStatus(product.warranty_expiry_date);
  const priceText = formatPrice(product.purchase_price);
  const iconName = CATEGORY_ICONS[product.category] || 'cube-outline';
  const metaParts = [product.brand, product.category].filter(Boolean);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.topRow}>
        {product.product_image_uri ? (
          <Image source={{ uri: product.product_image_uri }} style={styles.productThumb} />
        ) : (
          <View style={[styles.iconBox, warranty.status === 'expiring' && styles.iconBoxWarn]}>
            <Ionicons
              name={iconName}
              size={22}
              color={warranty.status === 'expiring' ? colors.warningText : colors.primary}
            />
          </View>
        )}
        <View style={styles.info}>
          <View style={styles.titleRow}>
            <Text style={styles.name} numberOfLines={1}>
              {product.name}
            </Text>
            {priceText ? <Text style={styles.price}>{priceText}</Text> : null}
          </View>
          {metaParts.length > 0 ? (
            <Text style={styles.meta} numberOfLines={1}>
              {metaParts.join(' • ')}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.leftTags}>
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={13} color={colors.onSurfaceVariant} />
            <Text style={styles.dateText}>
              {showExpiryDate
                ? `Exp: ${formatDate(product.warranty_expiry_date)}`
                : formatDate(product.purchase_date)}
            </Text>
          </View>
          {product.invoice_uri ? (
            <View style={styles.receiptTag}>
              <Ionicons
                name={product.invoice_type === 'pdf' ? 'document-text-outline' : 'image-outline'}
                size={12}
                color={colors.onSurfaceVariant}
              />
              <Text style={styles.receiptText}>
                {product.invoice_type === 'pdf' ? 'PDF' : 'Invoice'}
              </Text>
            </View>
          ) : null}
        </View>
        <StatusBadge status={warranty.status} label={warranty.label} />
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surfaceLowest,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.surfaceContainer,
      padding: spacing.md,
      marginBottom: spacing.sm,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    iconBox: {
      width: 44,
      height: 44,
      borderRadius: radius.md,
      backgroundColor: colors.surfaceContainer,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing.md,
    },
    productThumb: {
      width: 44,
      height: 44,
      borderRadius: radius.md,
      backgroundColor: colors.surfaceContainer,
      marginRight: spacing.md,
    },
    iconBoxWarn: {
      backgroundColor: colors.warningBg,
    },
    info: {
      flex: 1,
    },
    titleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.sm,
    },
    name: {
      ...typography.titleMd,
      color: colors.onSurface,
      flex: 1,
    },
    price: {
      ...typography.titleSm,
      color: colors.onSurface,
    },
    meta: {
      ...typography.bodySm,
      color: colors.onSurfaceVariant,
      marginTop: 2,
    },
    bottomRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: spacing.md,
    },
    leftTags: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    dateText: {
      ...typography.bodySm,
      color: colors.onSurfaceVariant,
    },
    receiptTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.surfaceDim,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: radius.full,
    },
    receiptText: {
      fontSize: 11,
      color: colors.onSurfaceVariant,
      fontWeight: '500',
    },
  });
