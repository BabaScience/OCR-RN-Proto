import { CameraView } from '@/components/CameraView';
import { StorageService } from '@/services/StorageService';
import { ScanResult } from '@/types';
import React, { useCallback } from 'react';
import { Alert } from 'react-native';

export default function ScannerScreen() {
  const handleScanComplete = useCallback(async (result: ScanResult) => {
    try {
      // Automatically save the scan result
      await StorageService.saveScanResult(result);
      console.log('Scan result saved successfully');
    } catch (error) {
      console.error('Error saving scan result:', error);
      Alert.alert('Warning', 'Failed to automatically save scan results. You can save them manually from the results view.');
    }
  }, []);

  return (
    <CameraView onScanComplete={handleScanComplete} />
  );
}
