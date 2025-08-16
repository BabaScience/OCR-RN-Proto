import { HistoryList } from '@/components/HistoryList';
import { ResultsPanel } from '@/components/ResultsPanel';
import { StorageService } from '@/services/StorageService';
import { OCRResult, ScanHistoryItem } from '@/types';
import React, { useCallback, useState } from 'react';
import { Alert, Modal, StyleSheet, View } from 'react-native';

export default function HistoryScreen() {
  const [selectedItem, setSelectedItem] = useState<ScanHistoryItem | null>(null);
  const [showResults, setShowResults] = useState(false);

  const handleItemPress = useCallback((item: ScanHistoryItem) => {
    setSelectedItem(item);
    setShowResults(true);
  }, []);

  const handleEditResult = useCallback(async (result: OCRResult, newText: string) => {
    if (!selectedItem) return;

    try {
      // Create updated scan result
      const updatedResult = { ...selectedItem.result };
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

      // Update the history item
      const updatedItem = {
        ...selectedItem,
        result: updatedResult,
        updatedAt: new Date(),
      };

      // Save the updated item
      await StorageService.saveScanResult(updatedResult);
      
      // Update local state
      setSelectedItem(updatedItem);
      
      Alert.alert('Success', 'Result updated successfully!');
    } catch (error) {
      console.error('Error updating result:', error);
      Alert.alert('Error', 'Failed to update result.');
    }
  }, [selectedItem]);

  const handleDeleteResult = useCallback(async (result: OCRResult) => {
    if (!selectedItem) return;

    Alert.alert(
      'Delete Result',
      'Are you sure you want to delete this result?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // Create updated scan result without the deleted item
              const updatedResult = { ...selectedItem.result };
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

              // Update the history item
              const updatedItem = {
                ...selectedItem,
                result: updatedResult,
                updatedAt: new Date(),
              };

              // Save the updated item
              await StorageService.saveScanResult(updatedResult);
              
              // Update local state
              setSelectedItem(updatedItem);
              
              Alert.alert('Success', 'Result deleted successfully!');
            } catch (error) {
              console.error('Error deleting result:', error);
              Alert.alert('Error', 'Failed to delete result.');
            }
          },
        },
      ]
    );
  }, [selectedItem]);

  const handleSaveResults = useCallback(async () => {
    if (!selectedItem) return;

    try {
      await StorageService.saveScanResult(selectedItem.result);
      Alert.alert('Success', 'Results saved successfully!');
      setShowResults(false);
      setSelectedItem(null);
    } catch (error) {
      console.error('Error saving results:', error);
      Alert.alert('Error', 'Failed to save results.');
    }
  }, [selectedItem]);

  return (
    <View style={styles.container}>
      <HistoryList
        onItemPress={handleItemPress}
        onRefresh={() => {
          // Refresh the history list
          setSelectedItem(null);
          setShowResults(false);
        }}
      />

      {/* Results Modal */}
      <Modal
        visible={showResults}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowResults(false)}
      >
        <View style={styles.modalContainer}>
          <ResultsPanel
            scanResult={selectedItem?.result || null}
            onEditResult={handleEditResult}
            onDeleteResult={handleDeleteResult}
            onSaveResults={handleSaveResults}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
});
