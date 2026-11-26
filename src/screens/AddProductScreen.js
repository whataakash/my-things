import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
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
import { colors, radius, spacing, typography } from '../theme/theme';
import {
  CATEGORIES,
  WARRANTY_PRESETS,
  calculateExpiryDate,
  getTodayString,
  parseDateString,
} from '../utils/warranty';

export default function AddProductScreen({ navigation, route }) {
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
  const [notes, setNotes] = useState('');
  const [invoice, setInvoice] = useState(null);
  const [originalInvoiceUri, setOriginalInvoiceUri] = useState('');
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
      setNotes(item.notes || '');
      setExistingNotifIds(item.notification_ids || []);
      if (item.invoice_uri) {
        setOriginalInvoiceUri(item.invoice_uri);
        setInvoice({
          uri: item.invoice_uri,
          type: item.invoice_type || 'image',
          name: item.invoice_name || 'Invoice',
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

  async function handleAttach(pickerFn) {
    try {
      const picked = await pickerFn();
      if (!picked) return;
      if (invoice?.uri && invoice.uri !== originalInvoiceUri) {
        deleteInvoiceFile(invoice.uri);
      }
      setInvoice(picked);
    } catch (err) {
      Alert.alert('Attachment Error', err.message || 'Could not attach invoice.');
    }
  }

  function handleRemoveInvoice() {
    if (invoice?.uri && invoice.uri !== originalInvoiceUri) {
      deleteInvoiceFile(invoice.uri);
    }
    setInvoice(null);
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
        notes: notes.trim(),
        invoice_uri: invoice?.uri || '',
        invoice_type: invoice?.type || '',
        invoice_name: invoice?.name || '',
        notification_ids: existingNotifIds,
      };

      let savedId = productId;
      if (isEditing) {
        await updateProduct(productId, payload);
        if (originalInvoiceUri && originalInvoiceUri !== payload.invoice_uri) {
          deleteInvoiceFile(originalInvoiceUri);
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
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Brand</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Sony"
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
        value={modelNumber}
        onChangeText={setModelNumber}
      />

      <View style={styles.row}>
        <View style={styles.half}>
          <Text style={styles.label}>Purchase Date (YYYY-MM-DD)</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            value={purchaseDate}
            onChangeText={handlePurchaseDateChange}
          />
        </View>
        <View style={styles.half}>
          <Text style={styles.label}>Price ($)</Text>
          <TextInput
            style={styles.input}
            placeholder="0.00"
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
            value={expiryDate}
            onChangeText={setExpiryDate}
          />
        </View>
      </View>

      <Text style={styles.label}>Invoice Attachment</Text>
      <View style={styles.attachRow}>
        <TouchableOpacity
          style={styles.attachBtn}
          onPress={() => handleAttach(captureInvoicePhoto)}
        >
          <Ionicons name="camera-outline" size={18} color={colors.primary} />
          <Text style={styles.attachText}>Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.attachBtn}
          onPress={() => handleAttach(pickInvoiceImage)}
        >
          <Ionicons name="image-outline" size={18} color={colors.primary} />
          <Text style={styles.attachText}>Gallery</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.attachBtn}
          onPress={() => handleAttach(pickInvoicePdf)}
        >
          <Ionicons name="document-outline" size={18} color={colors.primary} />
          <Text style={styles.attachText}>PDF / File</Text>
        </TouchableOpacity>
      </View>

      {invoice ? (
        <View style={styles.previewCard}>
          {invoice.type === 'image' ? (
            <Image source={{ uri: invoice.uri }} style={styles.thumb} />
          ) : (
            <View style={styles.pdfIcon}>
              <Ionicons name="document-text-outline" size={24} color={colors.primary} />
            </View>
          )}
          <Text style={styles.invoiceName} numberOfLines={1}>
            {invoice.name}
          </Text>
          <TouchableOpacity onPress={handleRemoveInvoice}>
            <Ionicons name="trash-outline" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>
      ) : null}

      <Text style={styles.label}>Notes</Text>
      <TextInput
        style={[styles.input, styles.notesInput]}
        placeholder="Store name, serial number, or extra details..."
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

const styles = StyleSheet.create({
  container: { padding: spacing.md, paddingBottom: 40 },
  label: {
    ...typography.labelMd,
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
