import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import type { ImageInput } from '@/services/ai';

export interface PickedImage extends ImageInput {
  uri: string;
}

export class PermissionDeniedError extends Error {
  constructor() {
    super('Camera permission is needed. Allow it in Android Settings → Apps → CalTrackAI → Permissions.');
    this.name = 'PermissionDeniedError';
  }
}

/**
 * Opens the camera or gallery and returns a compressed JPEG (max 1280 px) ready
 * for analysis. Smaller uploads are faster and cheaper. Returns null if cancelled.
 */
export async function pickImage(source: 'camera' | 'gallery'): Promise<PickedImage | null> {
  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) throw new PermissionDeniedError();
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.9, exif: false };
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
  const asset = result.canceled ? null : result.assets[0];
  if (!asset) return null;

  const longest = Math.max(asset.width, asset.height);
  const context = ImageManipulator.manipulate(asset.uri);
  if (longest > 1280) {
    context.resize(asset.width >= asset.height ? { width: 1280 } : { height: 1280 });
  }
  const rendered = await context.renderAsync();
  const saved = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: 0.7, base64: true });
  if (!saved.base64) return null;
  return { uri: saved.uri, base64: saved.base64, mimeType: 'image/jpeg' };
}
