import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as IntentLauncher from 'expo-intent-launcher';
import { Platform } from 'react-native';
import { getSettings } from '../db/settingsRepository';

async function getTargetDir() {
  const settings = await getSettings();
  if (settings.storageDirectoryUri) {
    return new Directory(settings.storageDirectoryUri);
  }
  const dir = new Directory(Paths.document, 'my-things');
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

async function saveToVault(sourceUri, originalName, fallbackExt = 'jpg') {
  const dir = await getTargetDir();
  const ext = getExtension(originalName || sourceUri, fallbackExt);
  const fileName = `invoice_${Date.now()}.${ext}`;
  const sourceFile = new File(sourceUri);
  const destFile = new File(dir, fileName);
  await sourceFile.copy(destFile);

  return {
    uri: destFile.uri,
    name: originalName || fileName,
    type: ext === 'pdf' ? 'pdf' : 'image',
  };
}

export async function pickStorageDirectory() {
  try {
    const dir = await Directory.pickDirectoryAsync();
    if (!dir?.uri) return null;
    if (formatDirectoryLabel(dir.uri).toLowerCase() === 'my-things') {
      return dir.uri;
    }
    try {
      const subDir = new Directory(dir, 'my-things');
      if (!subDir.exists) {
        subDir.create({ intermediates: true, idempotent: true });
      }
      return subDir.uri;
    } catch {
      return dir.uri;
    }
  } catch (err) {
    if (err?.message?.toLowerCase().includes('cancel')) {
      return null;
    }
    throw err;
  }
}

export function formatDirectoryLabel(uri) {
  if (!uri) return 'Default (Private App Storage)';
  try {
    const decoded = decodeURIComponent(uri);
    const parts = decoded.split(/[/:]/).filter(Boolean);
    return parts[parts.length - 1] || decoded;
  } catch {
    return uri;
  }
}

export async function captureInvoicePhoto() {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Camera permission is required to capture a photo.');
  }
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.85,
  });
  if (result.canceled || !result.assets?.length) return null;
  const asset = result.assets[0];
  return saveToVault(asset.uri, asset.fileName || 'camera-photo.jpg', 'jpg');
}

export async function pickInvoiceImage() {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Gallery permission is required to select an image.');
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.85,
  });
  if (result.canceled || !result.assets?.length) return null;
  const asset = result.assets[0];
  return saveToVault(asset.uri, asset.fileName || 'image.jpg', 'jpg');
}

export async function pickInvoicePdf() {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'image/*'],
    copyToCacheDirectory: true,
  });
  if (result.canceled || !result.assets?.length) return null;
  const asset = result.assets[0];
  const fallbackExt = asset.mimeType === 'application/pdf' ? 'pdf' : 'jpg';
  return saveToVault(asset.uri, asset.name || `document.${fallbackExt}`, fallbackExt);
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
  if (!uri) throw new Error('No file attached.');
  const file = new File(uri);
  if (!file.exists) {
    throw new Error('File not found on device.');
  }
  const mimeType = type === 'pdf' ? 'application/pdf' : 'image/*';
  if (Platform.OS === 'android') {
    await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
      data: file.contentUri,
      flags: 1,
      type: mimeType,
    });
    return;
  }
  await File.preview(file, { mimeType });
}
