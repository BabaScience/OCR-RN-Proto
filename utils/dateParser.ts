import { CodeType } from '@/types';

export interface ParsedDate {
  date: Date;
  format: string;
  confidence: number;
}

export function parseExpirationDate(text: string): ParsedDate | null {
  // Common expiration date patterns
  const patterns = [
    // MM/DD/YYYY or MM/DD/YY
    /(\b(0?[1-9]|1[0-2])[\/\-](0?[1-9]|[12]\d|3[01])[\/\-](\d{2}|\d{4})\b)/,
    // DD/MM/YYYY or DD/MM/YY
    /(\b(0?[1-9]|[12]\d|3[01])[\/\-](0?[1-9]|1[0-2])[\/\-](\d{2}|\d{4})\b)/,
    // YYYY-MM-DD
    /(\b(\d{4})[\/\-](0?[1-9]|1[0-2])[\/\-](0?[1-9]|[12]\d|3[01])\b)/,
    // MM.DD.YYYY
    /(\b(0?[1-9]|1[0-2])\.(0?[1-9]|[12]\d|3[01])\.(\d{2}|\d{4})\b)/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      try {
        let date: Date;
        const [fullMatch, ...groups] = match;
        
        if (groups.length === 3) {
          const [first, second, third] = groups;
          
          // Determine format based on pattern
          if (pattern === patterns[0]) { // MM/DD/YYYY
            const month = parseInt(first) - 1;
            const day = parseInt(second);
            const year = third.length === 2 ? 2000 + parseInt(third) : parseInt(third);
            date = new Date(year, month, day);
          } else if (pattern === patterns[1]) { // DD/MM/YYYY
            const day = parseInt(first);
            const month = parseInt(second) - 1;
            const year = third.length === 2 ? 2000 + parseInt(third) : parseInt(third);
            date = new Date(year, month, day);
          } else if (pattern === patterns[2]) { // YYYY-MM-DD
            const year = parseInt(first);
            const month = parseInt(second) - 1;
            const day = parseInt(third);
            date = new Date(year, month, day);
          } else { // MM.DD.YYYY
            const month = parseInt(first) - 1;
            const day = parseInt(second);
            const year = third.length === 2 ? 2000 + parseInt(third) : parseInt(third);
            date = new Date(year, month, day);
          }

          // Validate date
          if (date.getTime() && date.getFullYear() > 1900 && date.getFullYear() < 2100) {
            return {
              date,
              format: fullMatch,
              confidence: 0.9
            };
          }
        }
      } catch (error) {
        continue;
      }
    }
  }

  return null;
}

export function parseBatchCode(text: string): { code: string; confidence: number } | null {
  // Common batch code patterns
  const patterns = [
    // LOT123ABC, BATCH456DEF
    /\b(LOT|BATCH|B)\s*[A-Z0-9]{3,}\b/i,
    // B240815 (B + YYMMDD)
    /\bB\d{6}\b/,
    // Simple alphanumeric codes
    /\b[A-Z0-9]{4,12}\b/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const code = match[0];
      let confidence = 0.7;
      
      // Higher confidence for standard formats
      if (pattern === patterns[0]) confidence = 0.9;
      if (pattern === patterns[1]) confidence = 0.95;
      
      return { code, confidence };
    }
  }

  return null;
}

export function parseProductCode(text: string): { code: string; confidence: number } | null {
  // Common product code patterns
  const patterns = [
    // SKU789, PRODUCT CODE: ABC123, ITEM: PROD001
    /\b(SKU|PRODUCT|ITEM|CODE|REF|REFERENCE)\s*:?\s*([A-Z0-9\-]{3,})\b/i,
    // UPC/EAN barcodes (12-13 digits)
    /\b(\d{12,13})\b/,
    // Simple alphanumeric codes
    /\b[A-Z]{2,3}\d{3,6}\b/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const code = match[0];
      let confidence = 0.7;
      
      // Higher confidence for standard formats
      if (pattern === patterns[0]) confidence = 0.9;
      if (pattern === patterns[1]) confidence = 0.95;
      
      return { code, confidence };
    }
  }

  return null;
}

export function parseSerialNumber(text: string): { code: string; confidence: number } | null {
  // Common serial number patterns
  const patterns = [
    // SN789456123, SERIAL: ABC123DEF
    /\b(SERIAL|SER|SN)\s*:?\s*([A-Z0-9]{6,})\b/i,
    // Long alphanumeric sequences
    /\b[A-Z0-9]{8,}\b/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const code = match[0];
      let confidence = 0.7;
      
      // Higher confidence for standard formats
      if (pattern === patterns[0]) confidence = 0.9;
      
      return { code, confidence };
    }
  }

  return null;
}

export function parseManufacturingDate(text: string): ParsedDate | null {
  // Look for manufacturing date indicators
  const mfgPatterns = [
    /\b(MFG|PROD|MANUF)\s*:?\s*([0-9\/\-\.]+)/i,
    /\b(MANUFACTURED|PRODUCED)\s*:?\s*([0-9\/\-\.]+)/i,
  ];

  for (const pattern of mfgPatterns) {
    const match = text.match(pattern);
    if (match && match[2]) {
      const parsedDate = parseExpirationDate(match[2]);
      if (parsedDate) {
        return {
          ...parsedDate,
          confidence: parsedDate.confidence * 0.9 // Slightly lower confidence for manufacturing dates
        };
      }
    }
  }

  return null;
}

export function parseBestBeforeDate(text: string): ParsedDate | null {
  // Look for best before date indicators
  const bbPatterns = [
    /\b(BB|BEST BY|USE BY|BEST BEFORE)\s*:?\s*([0-9\/\-\.]+)/i,
    /\b(EXPIRES?|EXPIRY)\s*:?\s*([0-9\/\-\.]+)/i,
  ];

  for (const pattern of bbPatterns) {
    const match = text.match(pattern);
    if (match && match[2]) {
      const parsedDate = parseExpirationDate(match[2]);
      if (parsedDate) {
        return {
          ...parsedDate,
          confidence: parsedDate.confidence * 0.95
        };
      }
    }
  }

  return null;
}

export function classifyCodeType(text: string): { type: CodeType; confidence: number } {
  // Check for expiration date patterns
  if (parseExpirationDate(text)) {
    return { type: 'expirationDate', confidence: 0.9 };
  }

  // Check for manufacturing date patterns
  if (parseManufacturingDate(text)) {
    return { type: 'manufacturingDate', confidence: 0.85 };
  }

  // Check for best before date patterns
  if (parseBestBeforeDate(text)) {
    return { type: 'bestBeforeDate', confidence: 0.9 };
  }

  // Check for batch code patterns
  if (parseBatchCode(text)) {
    return { type: 'batchCode', confidence: 0.8 };
  }

  // Check for product code patterns
  if (parseProductCode(text)) {
    return { type: 'productCode', confidence: 0.8 };
  }

  // Check for serial number patterns
  if (parseSerialNumber(text)) {
    return { type: 'batchCode', confidence: 0.8 }; // Map to batchCode for now
  }

  // Default to unknown
  return { type: 'unknown', confidence: 0.1 };
}
