import { RealOCRService } from '@/services/RealOCRService';
import { StorageService } from '@/services/StorageService';
import { OCRResult, ScanResult } from '@/types';
import { CAMERA_CONFIG } from '@/utils/constants';
import { Ionicons } from '@expo/vector-icons';
import { Camera, CameraType, CameraView as ExpoCameraView, FlashMode, FocusMode } from 'expo-camera';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Alert,
    Dimensions,
    Modal,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { OCRSettings } from './OCRSettings';
import { ResultsPanel } from './ResultsPanel';
import { ScanOverlay } from './ScanOverlay';

const { width, height } = Dimensions.get('window');

interface CameraViewProps {
  onScanComplete?: (result: ScanResult) => void;
}

export const CameraView: React.FC<CameraViewProps> = ({ onScanComplete }) => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [cameraType, setCameraType] = useState<CameraType>('back');
  const [flashMode, setFlashMode] = useState<FlashMode>('off');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);

  const cameraRef = useRef<ExpoCameraView>(null);
  const ocrService = useRef(RealOCRService.getInstance());

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const startScanning = useCallback(async () => {
    if (!cameraRef.current) return;

    setIsScanning(true);
    setProcessingProgress(0);
    setShowResults(false);

    try {
      const result = await ocrService.current.processFrame(
        cameraRef.current,
        setProcessingProgress
      );

      if (result) {
        setScanResult(result);
        setShowResults(true);
        onScanComplete?.(result);
      }
    } catch (error) {
      console.error('Scanning error:', error);
      Alert.alert('Scanning Error', 'Failed to process the image. Please try again.');
    } finally {
      setIsScanning(false);
      setProcessingProgress(0);
    }
  }, [onScanComplete]);

  const stopScanning = useCallback(() => {
    setIsScanning(false);
    setProcessingProgress(0);
  }, []);

  const toggleCameraType = useCallback(() => {
    setCameraType((current: CameraType) => 
      current === 'back' ? 'front' : 'back'
    );
  }, []);

  const toggleFlash = useCallback(() => {
    setFlashMode((current: FlashMode) => 
      current === 'off' ? 'on' : 'off'
    );
  }, []);

  const handleSaveResults = useCallback(async () => {
    if (!scanResult) return;

    try {
      await StorageService.saveScanResult(scanResult);
      Alert.alert('Success', 'Scan results saved to history!');
      setShowResults(false);
      setScanResult(null);
    } catch (error) {
      console.error('Error saving results:', error);
      Alert.alert('Error', 'Failed to save scan results.');
    }
  }, [scanResult]);

  const handleEditResult = useCallback((result: OCRResult, newText: string) => {
    if (!scanResult) return;

    // Create a new scan result with the edited text
    const updatedResult = { ...scanResult };
    const updateArray = (array: OCRResult[]) => 
      array.map(item => 
        item === result ? { ...item, text: newText } : item
      );

    switch (result.codeType) {
      case 'expirationDate':
        updatedResult.expirationDates = updateArray(updatedResult.expirationDates);
        break;
      case 'batchCode':
        updatedResult.batchCodes = updateArray(updatedResult.batchCodes);
        break;
      case 'productCode':
        updatedResult.productCodes = updateArray(updatedResult.productCodes);
        break;
      case 'manufacturingDate':
        updatedResult.manufacturingDates = updateArray(updatedResult.manufacturingDates);
        break;
      case 'bestBeforeDate':
        updatedResult.bestBeforeDates = updateArray(updatedResult.bestBeforeDates);
        break;
    }

    setScanResult(updatedResult);
  }, [scanResult]);

  const handleDeleteResult = useCallback((result: OCRResult) => {
    if (!scanResult) return;

    Alert.alert(
      'Delete Result',
      'Are you sure you want to delete this result?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedResult = { ...scanResult };
            const removeFromArray = (array: OCRResult[]) => 
              array.filter(item => item !== result);

            switch (result.codeType) {
              case 'expirationDate':
                updatedResult.expirationDates = removeFromArray(updatedResult.expirationDates);
                break;
              case 'batchCode':
                updatedResult.batchCodes = removeFromArray(updatedResult.batchCodes);
                break;
              case 'productCode':
                updatedResult.productCodes = removeFromArray(updatedResult.productCodes);
                break;
              case 'manufacturingDate':
                updatedResult.manufacturingDates = removeFromArray(updatedResult.manufacturingDates);
                break;
              case 'bestBeforeDate':
                updatedResult.bestBeforeDates = removeFromArray(updatedResult.bestBeforeDates);
                break;
            }

            setScanResult(updatedResult);
          },
        },
      ]
    );
  }, [scanResult]);

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>No access to camera</Text>
        <Text style={styles.permissionSubtext}>
          Please enable camera access in your device settings to use the OCR scanner.
        </Text>
      </View>
    );
  }

  if (showResults && scanResult) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="white" />
        <View style={styles.resultsHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setShowResults(false)}
          >
            <Ionicons name="arrow-back" size={24} color="#007AFF" />
          </TouchableOpacity>
          <Text style={styles.resultsTitle}>Scan Results</Text>
          <View style={styles.placeholder} />
        </View>
        <ResultsPanel
          scanResult={scanResult}
          onEditResult={handleEditResult}
          onDeleteResult={handleDeleteResult}
          onSaveResults={handleSaveResults}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" />
      
      <ExpoCameraView
        ref={cameraRef}
        style={styles.camera}
        facing={cameraType}
        flash={flashMode}
        autofocus={CAMERA_CONFIG.autoFocus as FocusMode}
        zoom={CAMERA_CONFIG.zoom}
      />

      {/* Scan Overlay - positioned absolutely over camera */}
      <ScanOverlay
        isScanning={isScanning}
        onScanAreaChange={(area) => {
          // Handle scan area changes if needed
        }}
      />

      {/* Camera Controls - positioned absolutely over camera */}
      <View style={styles.controlsContainer}>
        {/* Top Controls */}
        <View style={styles.topControls}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={toggleCameraType}
          >
            <Ionicons name="camera-reverse" size={24} color="white" />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.controlButton}
            onPress={toggleFlash}
          >
            <Ionicons
              name={flashMode === 'on' ? 'flash' : 'flash-off'}
              size={24}
              color="white" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => setShowSettings(true)}
          >
            <Ionicons name="settings" size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Bottom Controls */}
        <View style={styles.bottomControls}>
          <TouchableOpacity
            style={styles.scanButton}
            onPress={isScanning ? stopScanning : startScanning}
            disabled={isScanning}
          >
            <View style={styles.scanButtonInner}>
              {isScanning ? (
                <View style={styles.processingIndicator}>
                  <Text style={styles.processingText}>
                    {Math.round(processingProgress * 100)}%
                  </Text>
                </View>
              ) : (
                <Ionicons name="scan" size={32} color="white" />
              )}
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Settings Modal */}
      <Modal
        visible={showSettings}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowSettings(false)}
      >
        <OCRSettings onClose={() => setShowSettings(false)} />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  camera: {
    flex: 1,
  },
  controlsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomControls: {
    alignItems: 'center',
  },
  scanButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'white',
  },
  scanButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingIndicator: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  permissionText: {
    fontSize: 18,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 16,
  },
  permissionSubtext: {
    fontSize: 16,
    color: '#adb5bd',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 40,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  backButton: {
    padding: 8,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
  },
  placeholder: {
    width: 40,
  },
});
