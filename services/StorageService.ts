import { OCRSettings as OCRSettingsType, ScanHistoryItem, ScanResult } from '@/types';
import { DEFAULT_OCR_SETTINGS, STORAGE_KEYS } from '@/utils/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

export class StorageService {
  // Scan History Management
  static async saveScanResult(result: ScanResult): Promise<string> {
    try {
      const history = await this.getScanHistory();
      const newItem: ScanHistoryItem = {
        id: Date.now().toString(),
        result,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      history.unshift(newItem);
      
      // Keep only last 100 scans
      if (history.length > 100) {
        history.splice(100);
      }
      
      await AsyncStorage.setItem(STORAGE_KEYS.SCAN_HISTORY, JSON.stringify(history));
      return newItem.id;
    } catch (error) {
      console.error('Error saving scan result:', error);
      throw error;
    }
  }

  static async getScanHistory(): Promise<ScanHistoryItem[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SCAN_HISTORY);
      if (data) {
        const history = JSON.parse(data);
        // Convert string dates back to Date objects
        return history.map((item: any) => ({
          ...item,
          result: {
            ...item.result,
            timestamp: new Date(item.result.timestamp),
          },
          createdAt: new Date(item.createdAt),
          updatedAt: new Date(item.updatedAt),
        }));
      }
      return [];
    } catch (error) {
      console.error('Error getting scan history:', error);
      return [];
    }
  }

  static async deleteScanHistoryItem(id: string): Promise<void> {
    try {
      const history = await this.getScanHistory();
      const filteredHistory = history.filter(item => item.id !== id);
      await AsyncStorage.setItem(STORAGE_KEYS.SCAN_HISTORY, JSON.stringify(filteredHistory));
    } catch (error) {
      console.error('Error deleting scan history item:', error);
      throw error;
    }
  }

  static async clearScanHistory(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.SCAN_HISTORY);
    } catch (error) {
      console.error('Error clearing scan history:', error);
      throw error;
    }
  }

  // OCR Settings Management
  static async saveOCRSettings(settings: Partial<OCRSettingsType>): Promise<void> {
    try {
      const currentSettings = await this.getOCRSettings();
      const updatedSettings = { ...currentSettings, ...settings };
      await AsyncStorage.setItem(STORAGE_KEYS.OCR_SETTINGS, JSON.stringify(updatedSettings));
    } catch (error) {
      console.error('Error saving OCR settings:', error);
      throw error;
    }
  }

  static async getOCRSettings(): Promise<OCRSettingsType> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.OCR_SETTINGS);
      if (data) {
        return JSON.parse(data);
      }
      return DEFAULT_OCR_SETTINGS;
    } catch (error) {
      console.error('Error getting OCR settings:', error);
      return DEFAULT_OCR_SETTINGS;
    }
  }

  static async resetOCRSettings(): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.OCR_SETTINGS, JSON.stringify(DEFAULT_OCR_SETTINGS));
    } catch (error) {
      console.error('Error resetting OCR settings:', error);
      throw error;
    }
  }

  // User Preferences Management
  static async saveUserPreference(key: string, value: any): Promise<void> {
    try {
      const preferences = await this.getUserPreferences();
      preferences[key] = value;
      await AsyncStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(preferences));
    } catch (error) {
      console.error('Error saving user preference:', error);
      throw error;
    }
  }

  static async getUserPreferences(): Promise<Record<string, any>> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
      if (data) {
        return JSON.parse(data);
      }
      return {};
    } catch (error) {
      console.error('Error getting user preferences:', error);
      return {};
    }
  }

  static async getUserPreference(key: string, defaultValue?: any): Promise<any> {
    try {
      const preferences = await this.getUserPreferences();
      return preferences[key] ?? defaultValue;
    } catch (error) {
      console.error('Error getting user preference:', error);
      return defaultValue;
    }
  }

  // Utility Methods
  static async exportData(): Promise<string> {
    try {
      const [history, settings, preferences] = await Promise.all([
        this.getScanHistory(),
        this.getOCRSettings(),
        this.getUserPreferences(),
      ]);

      const exportData = {
        scanHistory: history,
        ocrSettings: settings,
        userPreferences: preferences,
        exportDate: new Date().toISOString(),
        version: '1.0.0',
      };

      return JSON.stringify(exportData, null, 2);
    } catch (error) {
      console.error('Error exporting data:', error);
      throw error;
    }
  }

  static async importData(jsonData: string): Promise<void> {
    try {
      const data = JSON.parse(jsonData);
      
      if (data.scanHistory) {
        await AsyncStorage.setItem(STORAGE_KEYS.SCAN_HISTORY, JSON.stringify(data.scanHistory));
      }
      
      if (data.ocrSettings) {
        await AsyncStorage.setItem(STORAGE_KEYS.OCR_SETTINGS, JSON.stringify(data.ocrSettings));
      }
      
      if (data.userPreferences) {
        await AsyncStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(data.userPreferences));
      }
    } catch (error) {
      console.error('Error importing data:', error);
      throw error;
    }
  }

  static async getStorageStats(): Promise<{
    scanHistoryCount: number;
    totalStorageSize: number;
  }> {
    try {
      const history = await this.getScanHistory();
      const historySize = JSON.stringify(history).length;
      const settingsSize = JSON.stringify(await this.getOCRSettings()).length;
      const preferencesSize = JSON.stringify(await this.getUserPreferences()).length;
      
      return {
        scanHistoryCount: history.length,
        totalStorageSize: historySize + settingsSize + preferencesSize,
      };
    } catch (error) {
      console.error('Error getting storage stats:', error);
      return { scanHistoryCount: 0, totalStorageSize: 0 };
    }
  }
}
