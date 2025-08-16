export interface OCRServiceConfig {
  provider: 'local' | 'cloud' | 'hybrid';
  apiKey?: string;
  endpoint?: string;
  confidenceThreshold: number;
  maxRetries: number;
  timeout: number;
}

export const OCR_CONFIG: OCRServiceConfig = {
  provider: 'mlkit', // Now using ML Kit for real OCR
  confidenceThreshold: 0.7,
  maxRetries: 3,
  timeout: 10000, // 10 seconds
};

// Cloud OCR service configurations
export const CLOUD_OCR_SERVICES = {
  google: {
    name: 'Google Cloud Vision',
    endpoint: 'https://vision.googleapis.com/v1/images:annotate',
    requiresApiKey: true,
    features: ['TEXT_DETECTION', 'DOCUMENT_TEXT_DETECTION'],
  },
  azure: {
    name: 'Azure Computer Vision',
    endpoint: 'https://{endpoint}/vision/v3.2/read/analyze',
    requiresApiKey: true,
    features: ['Read'],
  },
  aws: {
    name: 'AWS Textract',
    endpoint: 'https://textract.{region}.amazonaws.com',
    requiresApiKey: true,
    features: ['DocumentAnalysis'],
  },
  tesseract: {
    name: 'Tesseract.js (Local)',
    endpoint: 'local',
    requiresApiKey: false,
    features: ['Text Recognition'],
  },
};

// Local OCR processing options
export const LOCAL_OCR_OPTIONS = {
  imagePreprocessing: {
    resize: { width: 1920, height: 1080 },
    compress: 0.9,
    format: 'JPEG' as const,
  },
  textDetection: {
    minConfidence: 0.6,
    maxTextLength: 1000,
    supportedLanguages: ['en'],
  },
  performance: {
    maxProcessingTime: 5000, // 5 seconds
    frameBufferSize: 3,
    processingInterval: 1000, // 1 second between frames
  },
};

// Text recognition patterns for different code types
export const TEXT_PATTERNS = {
  expirationDate: [
    /\b(EXP|EXPIRES?|EXPIRY)\s*:?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\b/i,
    /\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\s*(EXP|EXPIRES?|EXPIRY)\b/i,
    /\b(\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2})\s*(EXP|EXPIRES?|EXPIRY)\b/i,
  ],
  manufacturingDate: [
    /\b(MFG|MANUFACTURING|PRODUCTION|PROD)\s*:?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\b/i,
    /\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\s*(MFG|MANUFACTURING|PRODUCTION|PROD)\b/i,
  ],
  bestBeforeDate: [
    /\b(BB|BEST\s*BY|USE\s*BY|CONSUME\s*BY)\s*:?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\b/i,
    /\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\s*(BB|BEST\s*BY|USE\s*BY|CONSUME\s*BY)\b/i,
  ],
  batchCode: [
    /\b(LOT|BATCH|B|L)\s*:?\s*([A-Z0-9]{4,})\b/i,
    /\b([A-Z0-9]{4,})\s*(LOT|BATCH|B|L)\b/i,
    /\b([A-Z]{1,2}\d{6,})\b/i, // Format like B240815
  ],
  productCode: [
    /\b(SKU|PRODUCT|ITEM|CODE|REF|REFERENCE)\s*:?\s*([A-Z0-9\-]{3,})\b/i,
    /\b([A-Z0-9\-]{3,})\s*(SKU|PRODUCT|ITEM|CODE|REF|REFERENCE)\b/i,
    /\b(\d{12,13})\b/i, // UPC/EAN barcodes
  ],
  serialNumber: [
    /\b(SERIAL|SER|SN)\s*:?\s*([A-Z0-9]{6,})\b/i,
    /\b([A-Z0-9]{6,})\s*(SERIAL|SER|SN)\b/i,
  ],
};

// Confidence scoring weights
export const CONFIDENCE_WEIGHTS = {
  patternMatch: 0.4,
  textLength: 0.2,
  characterQuality: 0.2,
  position: 0.1,
  context: 0.1,
};

// Error messages for different OCR scenarios
export const OCR_ERROR_MESSAGES = {
  noTextDetected: 'No text detected in the image. Try adjusting the camera position or lighting.',
  lowConfidence: 'Text detected but confidence is low. Please verify the results manually.',
  processingFailed: 'OCR processing failed. Please try again.',
  imageTooBlurry: 'Image appears blurry. Please hold the camera steady.',
  noPermission: 'Camera permission required for OCR scanning.',
  serviceUnavailable: 'OCR service temporarily unavailable. Using local processing.',
};
