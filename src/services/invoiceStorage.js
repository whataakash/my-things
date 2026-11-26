import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

function getInvoicesDir() {
  const dir = new Directory(Paths.document, 'invoices');
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
}

function getExtension(name, fallback = 'jpg') {
  const parts = (name || '').split('.');
  if (parts.length > 1) {
    return parts.pop().toLowerCase();
  }
  return fallback;
}

function saveToVault(sourceUri, originalName, fallbackExt = 'jpg') {
  const dir = getInvoicesDir();
  const ext = getExtension(originalName || sourceUri, fallbackExt);
  const fileName = `invoice_${Date.now()}.${ext}`;
  const sourceFile = new File(sourceUri);
  const destFile = new File(dir, fileName);
  sourceFile.copy(destFile);

  return {
    uri: destFile.uri,
    name: originalName || fileName,
    type: ext === 'pdf' ? 'pdf' : 'image',
  };
}

export async function captureInvoicePhoto() {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Camera permission is required to capture an invoice.');
  }
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.85,
  });
  if (result.canceled || !result.assets?.length) return null;
  const asset = result.assets[0];
  return saveToVault(asset.uri, asset.fileName || 'camera-invoice.jpg', 'jpg');
}

export async function pickInvoiceImage() {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Gallery permission is required to select an invoice.');
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.85,
  });
  if (result.canceled || !result.assets?.length) return null;
  const asset = result.assets[0];
  return saveToVault(asset.uri, asset.fileName || 'invoice-image.jpg', 'jpg');
}

export async function pickInvoicePdf() {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'image/*'],
    copyToCacheDirectory: true,
  });
  if (result.canceled || !result.assets?.length) return null;
  const asset = result.assets[0];
  const fallbackExt = asset.mimeType === 'application/pdf' ? 'pdf' : 'jpg';
  return saveToVault(asset.uri, asset.name || `invoice.${fallbackExt}`, fallbackExt);
}

export function deleteInvoiceFile(uri) {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Ignore missing file errors on cleanup
  }
}

export async function openInvoiceFile(uri, type) {
  if (!uri) throw new Error('No invoice attached.');
  const file = new File(uri);
  if (!file.exists) {
    throw new Error('Invoice file not found on device.');
  }
  const mimeType = type === 'pdf' ? 'application/pdf' : 'image/jpeg';
  const canPreview = await File.canPreview(file, { mimeType });
  if (!canPreview) {
    throw new Error('No app available on this device to open this file.');
  }
  await File.preview(file, { mimeType });
}
