import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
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
import {
  createProduct,
  getProductById,
  updateProduct,
} from '../db/productRepository';
import { getSettings } from '../db/settingsRepository';
import {
  captureInvoicePhoto,
  deleteInvoiceFile,
  pickInvoiceImage,
  pickInvoicePdf,
} from '../services/invoiceStorage';
import { scheduleWarrantyNotifications } from '../services/notificationService';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing, typography } from '../theme/theme';
import {
  CATEGORIES,
  WARRANTY_PRESETS,
  calculateExpiryDate,
  getTodayString,
  parseDateString,
} from '../utils/warranty';

function AttachmentSection({ label, file, onPick, onRemove, includePdf = true, colors, styles }) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.attachRow}>
        <TouchableOpacity
          style={styles.attachBtn}
          onPress={() => onPick(captureInvoicePhoto)}
        >
          <Ionicons name="camera-outline" size={18} color={colors.primary} />
          <Text style={styles.attachText}>Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.attachBtn}
          onPress={() => onPick(pickInvoiceImage)}
        >
          <Ionicons name="image-outline" size={18} color={colors.primary} />
          <Text style={styles.attachText}>Gallery</Text>
        </TouchableOpacity>
        {includePdf ? (
          <TouchableOpacity
            style={styles.attachBtn}
            onPress={() => onPick(pickInvoicePdf)}
          >
            <Ionicons name="document-outline" size={18} color={colors.primary} />
            <Text style={styles.attachText}>PDF / File</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {file ? (
        <View style={styles.previewCard}>
          {file.type === 'image' ? (
            <Image source={{ uri: file.uri }} style={styles.thumb} />
          ) : (
            <View style={styles.pdfIcon}>
              <Ionicons name="document-text-outline" size={24} color={colors.primary} />
            </View>
          )}
          <Text style={styles.invoiceName} numberOfLines={1}>
            {file.name}
          </Text>
          <TouchableOpacity onPress={onRemove}>
            <Ionicons name="trash-outline" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

export default function AddProductScreen({ navigation, route }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const productId = route.params?.productId;
  const isEditing = Boolean(productId);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [modelNumber, setModelNumber] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(getTodayString());
  const [purchasePrice, setPurchasePrice] = useState('');
  const [warrantyMonths, setWarrantyMonths] = useState('12');
  const [expiryDate, setExpiryDate] = useState(
    calculateExpiryDate(getTodayString(), 12)
  );
  const [warrantyUrl, setWarrantyUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [productImage, setProductImage] = useState(null);
  const [invoice, setInvoice] = useState(null);
  const [warrantyDoc, setWarrantyDoc] = useState(null);
  const [originals, setOriginals] = useState({ image: '', invoice: '', doc: '' });
  const [existingNotifIds, setExistingNotifIds] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: isEditing ? 'Edit Product' : 'Add Product' });
    if (!productId) return;

    async function loadProduct() {
      const item = await getProductById(productId);
      if (!item) return;
      setName(item.name || '');
      setBrand(item.brand || '');
      setCategory(item.category || 'Electronics');
      setModelNumber(item.model_number || '');
      setPurchaseDate(item.purchase_date || '');
      setPurchasePrice(
        item.purchase_price !== null && item.purchase_price !== undefined
          ? String(item.purchase_price)
          : ''
      );
      setWarrantyMonths(
        item.warranty_months !== null && item.warranty_months !== undefined
          ? String(item.warranty_months)
          : ''
      );
      setExpiryDate(item.warranty_expiry_date || '');
      setWarrantyUrl(item.warranty_url || '');
      setNotes(item.notes || '');
      setExistingNotifIds(item.notification_ids || []);
      setOriginals({
        image: item.product_image_uri || '',
        invoice: item.invoice_uri || '',
        doc: item.warranty_doc_uri || '',
      });
      if (item.product_image_uri) {
        setProductImage({ uri: item.product_image_uri, type: 'image', name: 'Product Photo' });
      }
      if (item.invoice_uri) {
        setInvoice({
          uri: item.invoice_uri,
          type: item.invoice_type || 'image',
          name: item.invoice_name || 'Invoice',
        });
      }
      if (item.warranty_doc_uri) {
        setWarrantyDoc({
          uri: item.warranty_doc_uri,
          type: item.warranty_doc_type || 'pdf',
          name: item.warranty_doc_name || 'Warranty Document',
        });
      }
    }
    loadProduct();
  }, [productId, isEditing, navigation]);

  function handlePurchaseDateChange(text) {
    setPurchaseDate(text);
    const computed = calculateExpiryDate(text, warrantyMonths);
    if (computed) setExpiryDate(computed);
  }

  function handleWarrantyMonthsChange(text) {
    setWarrantyMonths(text);
    const computed = calculateExpiryDate(purchaseDate, text);
    if (computed) setExpiryDate(computed);
  }

  async function pickFileFor(current, originalUri, setter, pickerFn) {
    try {
      const picked = await pickerFn();
      if (!picked) return;
      if (current?.uri && current.uri !== originalUri) {
        deleteInvoiceFile(current.uri);
      }
      setter(picked);
    } catch (err) {
      Alert.alert('Attachment Error', err.message || 'Could not attach file.');
    }
  }

  function removeFileFor(current, originalUri, setter) {
    if (current?.uri && current.uri !== originalUri) {
      deleteInvoiceFile(current.uri);
    }
    setter(null);
  }

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert('Missing Name', 'Please enter the product name.');
      return;
    }
    if (purchaseDate && !parseDateString(purchaseDate)) {
      Alert.alert('Invalid Date', 'Purchase date must be in YYYY-MM-DD format.');
      return;
    }
    if (expiryDate && !parseDateString(expiryDate)) {
      Alert.alert('Invalid Date', 'Expiry date must be in YYYY-MM-DD format.');
      return;
    }

    setSaving(true);
    try {
      const priceValue = purchasePrice.trim() ? Number(purchasePrice) : null;
      if (purchasePrice.trim() && Number.isNaN(priceValue)) {
        Alert.alert('Invalid Price', 'Please enter a valid number for price.');
        setSaving(false);
        return;
      }

      const payload = {
        name: name.trim(),
        brand: brand.trim(),
        category,
        model_number: modelNumber.trim(),
        purchase_date: purchaseDate.trim(),
        purchase_price: priceValue,
        warranty_months: warrantyMonths.trim() ? Number(warrantyMonths) : null,
        warranty_expiry_date: expiryDate.trim(),
        warranty_url: warrantyUrl.trim(),
        notes: notes.trim(),
        product_image_uri: productImage?.uri || '',
        invoice_uri: invoice?.uri || '',
        invoice_type: invoice?.type || '',
        invoice_name: invoice?.name || '',
        warranty_doc_uri: warrantyDoc?.uri || '',
        warranty_doc_type: warrantyDoc?.type || '',
        warranty_doc_name: warrantyDoc?.name || '',
        notification_ids: existingNotifIds,
      };

      let savedId = productId;
      if (isEditing) {
        await updateProduct(productId, payload);
        if (originals.image && originals.image !== payload.product_image_uri) {
          deleteInvoiceFile(originals.image);
        }
        if (originals.invoice && originals.invoice !== payload.invoice_uri) {
          deleteInvoiceFile(originals.invoice);
        }
        if (originals.doc && originals.doc !== payload.warranty_doc_uri) {
          deleteInvoiceFile(originals.doc);
        }
      } else {
        savedId = await createProduct(payload);
      }

      const settings = await getSettings();
      const newNotifIds = await scheduleWarrantyNotifications(
        { ...payload, id: savedId },
        settings
      );
      await updateProduct(savedId, { ...payload, notification_ids: newNotifIds });

      navigation.goBack();
    } catch {
      Alert.alert('Save Failed', 'Could not save product. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Product Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Sony WH-1000XM5"
        placeholderTextColor={colors.onSurfaceVariant}
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Brand</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Sony"
        placeholderTextColor={colors.onSurfaceVariant}
        value={brand}
        onChangeText={setBrand}
      />

      <Text style={styles.label}>Category</Text>
      <View style={styles.chipGrid}>
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.label}>Model Number</Text>
      <TextInput
        style={styles.input}
        placeholder="Optional"
        placeholderTextColor={colors.onSurfaceVariant}
        value={modelNumber}
        onChangeText={setModelNumber}
      />

      <View style={styles.row}>
        <View style={styles.half}>
          <Text style={styles.label}>Purchase Date (YYYY-MM-DD)</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.onSurfaceVariant}
            value={purchaseDate}
            onChangeText={handlePurchaseDateChange}
          />
        </View>
        <View style={styles.half}>
          <Text style={styles.label}>Price ($)</Text>
          <TextInput
            style={styles.input}
            placeholder="0.00"
            placeholderTextColor={colors.onSurfaceVariant}
            keyboardType="decimal-pad"
            value={purchasePrice}
            onChangeText={setPurchasePrice}
          />
        </View>
      </View>

      <Text style={styles.label}>Warranty Duration</Text>
      <View style={styles.chipGrid}>
        {WARRANTY_PRESETS.map((preset) => {
          const active = Number(warrantyMonths) === preset.months;
          return (
            <TouchableOpacity
              key={preset.months}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => handleWarrantyMonthsChange(String(preset.months))}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {preset.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.row}>
        <View style={styles.half}>
          <Text style={styles.label}>Custom Months</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 18"
            placeholderTextColor={colors.onSurfaceVariant}
            keyboardType="number-pad"
            value={warrantyMonths}
            onChangeText={handleWarrantyMonthsChange}
          />
        </View>
        <View style={styles.half}>
          <Text style={styles.label}>Expiry Date</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.onSurfaceVariant}
            value={expiryDate}
            onChangeText={setExpiryDate}
          />
        </View>
      </View>

      <Text style={styles.label}>Warranty Link (URL)</Text>
      <TextInput
        style={styles.input}
        placeholder="https://manufacturer.com/warranty"
        placeholderTextColor={colors.onSurfaceVariant}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        value={warrantyUrl}
        onChangeText={setWarrantyUrl}
      />

      <AttachmentSection
        label="Product Photo (shown as item icon)"
        file={productImage}
        includePdf={false}
        colors={colors}
        styles={styles}
        onPick={(fn) => pickFileFor(productImage, originals.image, setProductImage, fn)}
        onRemove={() => removeFileFor(productImage, originals.image, setProductImage)}
      />

      <AttachmentSection
        label="Invoice Attachment"
        file={invoice}
        colors={colors}
        styles={styles}
        onPick={(fn) => pickFileFor(invoice, originals.invoice, setInvoice, fn)}
        onRemove={() => removeFileFor(invoice, originals.invoice, setInvoice)}
      />

      <AttachmentSection
        label="Warranty Document (PDF / Image)"
        file={warrantyDoc}
        colors={colors}
        styles={styles}
        onPick={(fn) => pickFileFor(warrantyDoc, originals.doc, setWarrantyDoc, fn)}
        onRemove={() => removeFileFor(warrantyDoc, originals.doc, setWarrantyDoc)}
      />

      <Text style={styles.label}>Notes</Text>
      <TextInput
        style={[styles.input, styles.notesInput]}
        placeholder="Store name, serial number, or extra details..."
        placeholderTextColor={colors.onSurfaceVariant}
        multiline
        value={notes}
        onChangeText={setNotes}
      />

      <TouchableOpacity
        style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveBtnText}>
          {saving ? 'Saving...' : isEditing ? 'Update Product' : 'Save Product'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    container: { padding: spacing.md, paddingBottom: 40, backgroundColor: colors.surface },
    label: {
      ...typography.labelMd,
      color: colors.onSurface,
      marginTop: spacing.md,
      marginBottom: spacing.xs,
    },
    input: {
      backgroundColor: colors.surfaceLowest,
      borderWidth: 1,
      borderColor: colors.surfaceHighest,
      borderRadius: radius.md,
      paddingHorizontal: 12,
      height: 46,
      color: colors.onSurface,
      fontSize: 14,
    },
    notesInput: {
      height: 90,
      paddingTop: 12,
      textAlignVertical: 'top',
    },
    row: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    half: { flex: 1 },
    chipGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
      marginTop: spacing.xs,
    },
    chip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: colors.surfaceHighest,
      backgroundColor: colors.surfaceLowest,
    },
    chipActive: {
      backgroundColor: colors.secondaryContainer,
      borderColor: colors.secondaryContainer,
    },
    chipText: { fontSize: 12, color: colors.onSurfaceVariant, fontWeight: '500' },
    chipTextActive: { color: colors.onSecondaryContainer },
    attachRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginTop: spacing.xs,
    },
    attachBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: colors.surfaceContainer,
      paddingVertical: 11,
      borderRadius: radius.md,
    },
    attachText: {
      fontSize: 13,
      fontWeight: '500',
      color: colors.primary,
    },
    previewCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.surfaceLowest,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.surfaceContainer,
      padding: spacing.sm,
      marginTop: spacing.sm,
    },
    thumb: { width: 44, height: 44, borderRadius: radius.sm },
    pdfIcon: {
      width: 44,
      height: 44,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceContainer,
      alignItems: 'center',
      justifyContent: 'center',
    },
    invoiceName: { ...typography.bodyMd, flex: 1, color: colors.onSurface },
    saveBtn: {
      backgroundColor: colors.primary,
      borderRadius: radius.full,
      paddingVertical: 15,
      alignItems: 'center',
      marginTop: spacing.lg,
    },
    saveBtnDisabled: { opacity: 0.6 },
    saveBtnText: { color: colors.onPrimary, fontSize: 15, fontWeight: '600' },
  });
