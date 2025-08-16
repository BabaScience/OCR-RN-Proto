import { SCAN_OVERLAY_CONFIG } from '@/utils/constants';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, Text, View } from 'react-native';

const { width, height } = Dimensions.get('window');

interface ScanOverlayProps {
  isScanning: boolean;
  onScanAreaChange?: (area: { x: number; y: number; width: number; height: number }) => void;
}

export const ScanOverlay: React.FC<ScanOverlayProps> = ({ 
  isScanning, 
  onScanAreaChange 
}) => {
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  const cornerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isScanning) {
      // Animate scan line
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: false,
          }),
          Animated.timing(scanLineAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: false,
          }),
        ])
      ).start();

      // Animate corner indicators
      Animated.loop(
        Animated.sequence([
          Animated.timing(cornerAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: false,
          }),
          Animated.timing(cornerAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: false,
          }),
        ])
      ).start();
    } else {
      scanLineAnim.stopAnimation();
      cornerAnim.stopAnimation();
    }
  }, [isScanning, scanLineAnim, cornerAnim]);

  useEffect(() => {
    // Calculate scan area and notify parent
    const scanArea = {
      x: width * 0.1,
      y: height * 0.2,
      width: width * 0.8,
      height: height * 0.4,
    };
    onScanAreaChange?.(scanArea);
  }, [onScanAreaChange]);

  const scanLineTranslateY = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [height * 0.2, height * 0.6],
  });

  const cornerOpacity = cornerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  const renderCorner = (position: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight') => {
    const isTop = position.includes('top');
    const isLeft = position.includes('Left');
    
    const cornerStyle = [
      styles.corner,
      {
        top: isTop ? height * 0.2 : height * 0.6 - SCAN_OVERLAY_CONFIG.cornerLength,
        left: isLeft ? width * 0.1 : width * 0.9 - SCAN_OVERLAY_CONFIG.cornerThickness,
        borderTopWidth: isTop ? SCAN_OVERLAY_CONFIG.cornerThickness : 0,
        borderBottomWidth: !isTop ? SCAN_OVERLAY_CONFIG.cornerThickness : 0,
        borderLeftWidth: isLeft ? SCAN_OVERLAY_CONFIG.cornerThickness : 0,
        borderRightWidth: !isLeft ? SCAN_OVERLAY_CONFIG.cornerThickness : 0,
        borderTopLeftRadius: position === 'topLeft' ? 0 : undefined,
        borderTopRightRadius: position === 'topRight' ? 0 : undefined,
        borderBottomLeftRadius: position === 'bottomLeft' ? 0 : undefined,
        borderBottomRightRadius: position === 'bottomRight' ? 0 : undefined,
      },
    ];

    return (
      <Animated.View
        key={position}
        style={[cornerStyle, { opacity: cornerOpacity }]}
      />
    );
  };

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Semi-transparent overlay */}
      <View style={styles.overlay} />
      
      {/* Scan area cutout */}
      <View style={styles.scanArea} />
      
      {/* Corner indicators */}
      {renderCorner('topLeft')}
      {renderCorner('topRight')}
      {renderCorner('bottomLeft')}
      {renderCorner('bottomRight')}
      
      {/* Scanning line */}
      {isScanning && (
        <Animated.View
          style={[
            styles.scanLine,
            {
              transform: [{ translateY: scanLineTranslateY }],
            },
          ]}
        />
      )}
      
      {/* Scan area border */}
      <View style={styles.scanBorder} />
      
      {/* Instructions text */}
      <View style={styles.instructionsContainer}>
        <View style={styles.instructionsBox}>
          <Text style={styles.instructionsText}>
            Position the food container within the frame
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  scanArea: {
    position: 'absolute',
    top: height * 0.2,
    left: width * 0.1,
    width: width * 0.8,
    height: height * 0.4,
    backgroundColor: 'transparent',
  },
  scanBorder: {
    position: 'absolute',
    top: height * 0.2,
    left: width * 0.1,
    width: width * 0.8,
    height: height * 0.4,
    borderWidth: 2,
    borderColor: SCAN_OVERLAY_CONFIG.cornerColor,
    borderRadius: 8,
  },
  corner: {
    position: 'absolute',
    width: SCAN_OVERLAY_CONFIG.cornerLength,
    height: SCAN_OVERLAY_CONFIG.cornerLength,
    borderColor: SCAN_OVERLAY_CONFIG.cornerColor,
  },
  scanLine: {
    position: 'absolute',
    left: width * 0.1,
    width: width * 0.8,
    height: SCAN_OVERLAY_CONFIG.scanLineHeight,
    backgroundColor: SCAN_OVERLAY_CONFIG.scanLineColor,
    borderRadius: 1,
  },
  instructionsContainer: {
    position: 'absolute',
    bottom: height * 0.15,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  instructionsBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
  },
  instructionsText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
});
