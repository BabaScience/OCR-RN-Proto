import { CodeType, OCRSettings as OCRSettingsType } from '@/types';
import { FocusMode } from 'expo-camera';

export const DEFAULT_OCR_SETTINGS: OCRSettingsType = {
  sensitivity: 0.7,
  supportedFormats: [
    'expirationDate',
    'batchCode',
    'productCode',
    'manufacturingDate',
    'bestBeforeDate'
  ],
  enableFlash: false,
  enableAutoFocus: true,
  confidenceThreshold: 0.6,
};

export const CODE_TYPE_LABELS: Record<CodeType, string> = {
  expirationDate: 'Expiration Date',
  batchCode: 'Batch Code',
  productCode: 'Product Code',
  manufacturingDate: 'Manufacturing Date',
  bestBeforeDate: 'Best Before Date',
  unknown: 'Unknown',
};

export const CODE_TYPE_COLORS: Record<CodeType, string> = {
  expirationDate: '#FF6B6B',
  batchCode: '#4ECDC4',
  productCode: '#45B7D1',
  manufacturingDate: '#96CEB4',
  bestBeforeDate: '#FFEAA7',
  unknown: '#DDA0DD',
};

export const SCAN_OVERLAY_CONFIG = {
  cornerLength: 30,
  cornerThickness: 5,
  scanLineHeight: 2,
  scanLineColor: '#00FF00',
  cornerColor: '#00FF00',
  overlayOpacity: 0.3,
};

export const CAMERA_CONFIG = {
  quality: 0.8,
  maxWidth: 1920,
  maxHeight: 1080,
  autoFocus: 'on' as FocusMode,
  flashMode: 'off',
  whiteBalance: 'auto',
  zoom: 0,
};

export const STORAGE_KEYS = {
  SCAN_HISTORY: 'ocr_scan_history',
  OCR_SETTINGS: 'ocr_settings',
  USER_PREFERENCES: 'ocr_user_preferences',
};

export const PERFORMANCE_CONFIG = {
  maxFramesInMemory: 5,
  processingInterval: 1000, // ms
  minConfidenceForDisplay: 0.5,
  maxResultsPerScan: 20,
};
