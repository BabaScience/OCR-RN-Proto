export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type CodeType = 'expirationDate' | 'batchCode' | 'productCode' | 'manufacturingDate' | 'bestBeforeDate' | 'unknown';

export interface OCRResult {
  text: string;
  confidence: number;
  boundingBox: BoundingBox;
  codeType: CodeType;
  timestamp: Date;
}

export interface ScanResult {
  expirationDates: OCRResult[];
  batchCodes: OCRResult[];
  productCodes: OCRResult[];
  manufacturingDates: OCRResult[];
  bestBeforeDates: OCRResult[];
  timestamp: Date;
  imageUri?: string;
}

export interface OCRSettings {
  sensitivity: number;
  supportedFormats: CodeType[];
  enableFlash: boolean;
  enableAutoFocus: boolean;
  confidenceThreshold: number;
}

export interface ScanHistoryItem {
  id: string;
  result: ScanResult;
  createdAt: Date;
  updatedAt: Date;
}
