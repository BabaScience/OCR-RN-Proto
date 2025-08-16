import { StorageService } from '@/services/StorageService';
import { CodeType, OCRSettings as OCRSettingsType } from '@/types';
import { CODE_TYPE_COLORS, CODE_TYPE_LABELS, DEFAULT_OCR_SETTINGS } from '@/utils/constants';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    Slider,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface OCRSettingsProps {
  onClose?: () => void;
}

export const OCRSettings: React.FC<OCRSettingsProps> = ({ onClose }) => {
  const [settings, setSettings] = useState<OCRSettingsType>(DEFAULT_OCR_SETTINGS);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const savedSettings = await StorageService.getOCRSettings();
      setSettings(savedSettings);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }, []);

  const updateSetting = useCallback((key: keyof OCRSettingsType, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  }, []);

  const toggleFormat = useCallback((format: CodeType) => {
    const newFormats = settings.supportedFormats.includes(format)
      ? settings.supportedFormats.filter(f => f !== format)
      : [...settings.supportedFormats, format];
    
    updateSetting('supportedFormats', newFormats);
  }, [settings.supportedFormats, updateSetting]);

  const saveSettings = useCallback(async () => {
    try {
      await StorageService.saveOCRSettings(settings);
      setHasChanges(false);
      Alert.alert('Success', 'Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('Error', 'Failed to save settings.');
    }
  }, [settings]);

  const resetSettings = useCallback(async () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default values?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await StorageService.resetOCRSettings();
              await loadSettings();
              setHasChanges(false);
              Alert.alert('Success', 'Settings reset to default values.');
            } catch (error) {
              console.error('Error resetting settings:', error);
              Alert.alert('Error', 'Failed to reset settings.');
            }
          },
        },
      ]
    );
  }, [loadSettings]);

  const handleClose = useCallback(() => {
    if (hasChanges) {
      Alert.alert(
        'Unsaved Changes',
        'You have unsaved changes. Do you want to save them before closing?',
        [
          { text: 'Don\'t Save', style: 'destructive', onPress: onClose },
          { text: 'Cancel', style: 'cancel' },
          { text: 'Save', onPress: saveSettings },
        ]
      );
    } else {
      onClose?.();
    }
  }, [hasChanges, onClose, saveSettings]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
          <Ionicons name="close" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.title}>OCR Settings</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Sensitivity Setting */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recognition Sensitivity</Text>
          <Text style={styles.sectionDescription}>
            Adjust how sensitive the OCR is to detecting text. Higher values may detect more text but could include false positives.
          </Text>
          
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>Low</Text>
            <Slider
              style={styles.slider}
              minimumValue={0.1}
              maximumValue={1.0}
              value={settings.sensitivity}
              onValueChange={(value) => updateSetting('sensitivity', value)}
              minimumTrackTintColor="#007AFF"
              maximumTrackTintColor="#E5E5EA"
              thumbStyle={styles.sliderThumb}
            />
            <Text style={styles.sliderLabel}>High</Text>
          </View>
          
          <Text style={styles.sliderValue}>
            {Math.round(settings.sensitivity * 100)}%
          </Text>
        </View>

        {/* Confidence Threshold */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Confidence Threshold</Text>
          <Text style={styles.sectionDescription}>
            Only display results with confidence above this threshold. Higher values mean more accurate but fewer results.
          </Text>
          
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>Low</Text>
            <Slider
              style={styles.slider}
              minimumValue={0.1}
              maximumValue={1.0}
              value={settings.confidenceThreshold}
              onValueChange={(value) => updateSetting('confidenceThreshold', value)}
              minimumTrackTintColor="#007AFF"
              maximumTrackTintColor="#E5E5EA"
              thumbStyle={styles.sliderThumb}
            />
            <Text style={styles.sliderLabel}>High</Text>
          </View>
          
          <Text style={styles.sliderValue}>
            {Math.round(settings.confidenceThreshold * 100)}%
          </Text>
        </View>

        {/* Supported Formats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Supported Code Types</Text>
          <Text style={styles.sectionDescription}>
            Select which types of codes you want the OCR to detect and process.
          </Text>
          
          {Object.entries(CODE_TYPE_LABELS).map(([key, label]) => {
            if (key === 'unknown') return null;
            
            const codeType = key as CodeType;
            const isEnabled = settings.supportedFormats.includes(codeType);
            
            return (
              <TouchableOpacity
                key={key}
                style={styles.formatItem}
                onPress={() => toggleFormat(codeType)}
              >
                <View style={styles.formatInfo}>
                  <View
                    style={[
                      styles.formatIndicator,
                      { backgroundColor: CODE_TYPE_COLORS[codeType] },
                    ]}
                  />
                  <Text style={styles.formatLabel}>{label}</Text>
                </View>
                <Switch
                  value={isEnabled}
                  onValueChange={() => toggleFormat(codeType)}
                  trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
                  thumbColor={isEnabled ? '#FFFFFF' : '#FFFFFF'}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Camera Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Camera Settings</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="flash" size={20} color="#6C757D" />
              <Text style={styles.settingLabel}>Enable Flash</Text>
              <Text style={styles.settingDescription}>
                Automatically use flash when lighting is poor
              </Text>
            </View>
            <Switch
              value={settings.enableFlash}
              onValueChange={(value) => updateSetting('enableFlash', value)}
              trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
              thumbColor={settings.enableFlash ? '#FFFFFF' : '#FFFFFF'}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="eye" size={20} color="#6C757D" />
              <Text style={styles.settingLabel}>Auto Focus</Text>
              <Text style={styles.settingDescription}>
                Automatically focus on detected text
              </Text>
            </View>
            <Switch
              value={settings.enableAutoFocus}
              onValueChange={(value) => updateSetting('enableAutoFocus', value)}
              trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
              thumbColor={settings.enableAutoFocus ? '#FFFFFF' : '#FFFFFF'}
            />
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.resetButton}
          onPress={resetSettings}
        >
          <Ionicons name="refresh" size={20} color="#6C757D" />
          <Text style={styles.resetButtonText}>Reset to Default</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.saveButton,
            !hasChanges && styles.saveButtonDisabled,
          ]}
          onPress={saveSettings}
          disabled={!hasChanges}
        >
          <Text style={styles.saveButtonText}>Save Settings</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  closeButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#6C757D',
    lineHeight: 20,
    marginBottom: 16,
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  slider: {
    flex: 1,
    marginHorizontal: 16,
  },
  sliderLabel: {
    fontSize: 12,
    color: '#6C757D',
    fontWeight: '500',
  },
  sliderThumb: {
    backgroundColor: '#007AFF',
    width: 20,
    height: 20,
  },
  sliderValue: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  formatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  formatInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  formatIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  formatLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212529',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212529',
    marginTop: 4,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#6C757D',
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
    gap: 12,
  },
  resetButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  resetButtonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
    color: '#6C757D',
  },
  saveButton: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#E5E5EA',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});
