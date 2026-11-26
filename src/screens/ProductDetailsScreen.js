import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import StatusBadge from '../components/StatusBadge';
import { deleteProduct, getProductById } from '../db/productRepository';
import { deleteInvoiceFile, openInvoiceFile } from '../services/invoiceStorage';
import { cancelProductNotifications } from '../services/notificationService';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing, typography } from '../theme/theme';
import { formatDate, formatPrice, getWarrantyStatus } from '../utils/warranty';

function DetailRow({ label, value, styles }) {
  if (!value) return null;
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function DocumentCard({ title, uri, type, name, emptyText, onOpen, colors, styles }) {
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {uri ? (
        <View>
          {type === 'image' ? (
            <Image source={{ uri }} style={styles.invoiceImage} />
          ) : (
            <View style={styles.pdfBox}>
              <Ionicons name="document-text-outline" size={28} color={colors.primary} />
              <Text style={styles.pdfName} numberOfLines={1}>
                {name || 'Document'}
              </Text>
            </View>
          )}
          <TouchableOpacity style={styles.tonalBtn} onPress={onOpen}>
            <Ionicons name="open-outline" size={18} color={colors.onPrimaryContainer} />
            <Text style={styles.tonalBtnText}>Open {title}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Text style={styles.emptyText}>{emptyText}</Text>
      )}
    </View>
  );
}

export default function ProductDetailsScreen({ navigation, route }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const { productId } = route.params;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      async function load() {
        try {
          const item = await getProductById(productId);
          if (active) setProduct(item);
        } finally {
          if (active) setLoading(false);
        }
      }
      load();
      return () => {
        active = false;
      };
    }, [productId])
  );

  async function handleOpenFile(uri, type) {
    try {
      await openInvoiceFile(uri, type);
    } catch (err) {
      Alert.alert('Cannot Open File', err.message || 'Failed to open file.');
    }
  }

  async function handleOpenUrl(rawUrl) {
    const url = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Invalid Link', 'Could not open this warranty URL.');
    }
  }

  function handleDelete() {
    Alert.alert(
      'Delete Product',
      `Remove "${product.name}" and its saved files?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await cancelProductNotifications(product.notification_ids);
            deleteInvoiceFile(product.product_image_uri);
            deleteInvoiceFile(product.invoice_uri);
            deleteInvoiceFile(product.warranty_doc_uri);
            await deleteProduct(product.id);
            navigation.goBack();
          },
        },
      ]
    );
  }

  if (loading) {
    return <ActivityIndicator style={styles.loader} color={colors.primary} />;
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Product not found.</Text>
      </View>
    );
  }

  const warranty = getWarrantyStatus(product.warranty_expiry_date);
  const daysText =
    warranty.daysLeft === null
      ? '—'
      : warranty.daysLeft < 0
      ? `Expired ${Math.abs(warranty.daysLeft)} days ago`
      : `${warranty.daysLeft} days remaining`;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          {product.product_image_uri ? (
            <Image source={{ uri: product.product_image_uri }} style={styles.productPhoto} />
          ) : null}
          <View style={styles.headerInfo}>
            <Text style={styles.headline}>{product.name}</Text>
            <Text style={styles.meta}>
              {[product.brand, product.category].filter(Boolean).join(' • ') || 'Uncategorized'}
            </Text>
            <View style={styles.badgeWrap}>
              <StatusBadge status={warranty.status} label={warranty.label} />
            </View>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Purchase &amp; Product Info</Text>
        <DetailRow label="Model Number" value={product.model_number} styles={styles} />
        <DetailRow label="Purchase Date" value={formatDate(product.purchase_date)} styles={styles} />
        <DetailRow label="Purchase Price" value={formatPrice(product.purchase_price)} styles={styles} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Warranty Details</Text>
        <DetailRow
          label="Duration"
          value={product.warranty_months ? `${product.warranty_months} months` : ''}
          styles={styles}
        />
        <DetailRow label="Expiry Date" value={formatDate(product.warranty_expiry_date)} styles={styles} />
        <DetailRow label="Remaining" value={daysText} styles={styles} />
        {product.warranty_url ? (
          <TouchableOpacity
            style={[styles.tonalBtn, { marginTop: spacing.sm }]}
            onPress={() => handleOpenUrl(product.warranty_url)}
          >
            <Ionicons name="link-outline" size={18} color={colors.onPrimaryContainer} />
            <Text style={styles.tonalBtnText}>Open Warranty Link</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {product.notes ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Notes</Text>
          <Text style={styles.notesText}>{product.notes}</Text>
        </View>
      ) : null}

      <DocumentCard
        title="Invoice"
        uri={product.invoice_uri}
        type={product.invoice_type}
        name={product.invoice_name}
        emptyText="No invoice attached."
        colors={colors}
        styles={styles}
        onOpen={() => handleOpenFile(product.invoice_uri, product.invoice_type)}
      />

      <DocumentCard
        title="Warranty Document"
        uri={product.warranty_doc_uri}
        type={product.warranty_doc_type}
        name={product.warranty_doc_name}
        emptyText="No warranty document attached."
        colors={colors}
        styles={styles}
        onOpen={() => handleOpenFile(product.warranty_doc_uri, product.warranty_doc_type)}
      />

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => navigation.navigate('AddProduct', { productId: product.id })}
        >
          <Ionicons name="create-outline" size={18} color={colors.onPrimary} />
          <Text style={styles.editBtnText}>Edit Product</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={18} color={colors.error} />
          <Text style={styles.deleteBtnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    container: { padding: spacing.md, paddingBottom: 40, backgroundColor: colors.surface },
    loader: { marginTop: spacing.xl },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
    card: {
      backgroundColor: colors.surfaceLowest,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.surfaceContainer,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    productPhoto: {
      width: 68,
      height: 68,
      borderRadius: radius.md,
      backgroundColor: colors.surfaceContainer,
    },
    headerInfo: { flex: 1 },
    headline: { ...typography.headline, color: colors.onSurface },
    meta: { ...typography.bodyMd, color: colors.onSurfaceVariant, marginTop: 4 },
    badgeWrap: { marginTop: spacing.sm },
    sectionTitle: { ...typography.titleMd, color: colors.onSurface, marginBottom: spacing.sm },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 6,
    },
    detailLabel: { ...typography.bodySm, color: colors.onSurfaceVariant },
    detailValue: { ...typography.titleSm, color: colors.onSurface },
    notesText: { ...typography.bodyMd, color: colors.onSurfaceVariant },
    emptyText: { ...typography.bodySm, color: colors.onSurfaceVariant },
    invoiceImage: {
      width: '100%',
      height: 200,
      borderRadius: radius.md,
      backgroundColor: colors.surfaceContainer,
      marginBottom: spacing.sm,
    },
    pdfBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.surfaceDim,
      padding: spacing.md,
      borderRadius: radius.md,
      marginBottom: spacing.sm,
    },
    pdfName: { ...typography.bodyMd, flex: 1, color: colors.onSurface },
    tonalBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: colors.primaryContainer,
      borderRadius: radius.full,
      paddingVertical: 11,
    },
    tonalBtnText: {
      color: colors.onPrimaryContainer,
      fontWeight: '600',
      fontSize: 14,
    },
    actionsRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginTop: spacing.xs,
    },
    editBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: colors.primary,
      borderRadius: radius.full,
      paddingVertical: 14,
    },
    editBtnText: { color: colors.onPrimary, fontWeight: '600', fontSize: 15 },
    deleteBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: colors.errorBg,
      borderRadius: radius.full,
      paddingHorizontal: spacing.lg,
      paddingVertical: 14,
    },
    deleteBtnText: { color: colors.error, fontWeight: '600', fontSize: 15 },
  });
