import { OCRResult, ScanResult } from '@/types';
import { CODE_TYPE_COLORS, CODE_TYPE_LABELS } from '@/utils/constants';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ResultsPanelProps {
  scanResult: ScanResult | null;
  onEditResult?: (result: OCRResult, newText: string) => void;
  onDeleteResult?: (result: OCRResult) => void;
  onSaveResults?: () => void;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({
  scanResult,
  onEditResult,
  onDeleteResult,
  onSaveResults,
}) => {
  if (!scanResult) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No scan results yet</Text>
        <Text style={styles.emptySubtext}>Point your camera at a food container to start scanning</Text>
      </View>
    );
  }

  const renderResultItem = (result: OCRResult, index: number) => (
    <View key={`${result.codeType}-${index}`} style={styles.resultItem}>
      <View style={styles.resultHeader}>
        <View style={styles.resultTypeContainer}>
          <View
            style={[
              styles.resultTypeIndicator,
              { backgroundColor: CODE_TYPE_COLORS[result.codeType] },
            ]}
          />
          <Text style={styles.resultTypeText}>
            {CODE_TYPE_LABELS[result.codeType]}
          </Text>
        </View>
        <View style={styles.resultActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onEditResult?.(result, result.text)}
          >
            <Text style={styles.actionButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => onDeleteResult?.(result)}
          >
            <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <Text style={styles.resultText}>{result.text}</Text>
      
      <View style={styles.resultFooter}>
        <Text style={styles.confidenceText}>
          Confidence: {Math.round(result.confidence * 100)}%
        </Text>
        <Text style={styles.timestampText}>
          {result.timestamp.toLocaleTimeString()}
        </Text>
      </View>
    </View>
  );

  const renderResultSection = (
    title: string,
    results: OCRResult[],
    color: string
  ) => {
    if (results.length === 0) return null;

    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View
            style={[styles.sectionIndicator, { backgroundColor: color }]}
          />
          <Text style={styles.sectionTitle}>{title}</Text>
          <Text style={styles.sectionCount}>({results.length})</Text>
        </View>
        {results.map((result, index) => renderResultItem(result, index))}
      </View>
    );
  };

  const totalResults =
    scanResult.expirationDates.length +
    scanResult.batchCodes.length +
    scanResult.productCodes.length +
    scanResult.manufacturingDates.length +
    scanResult.bestBeforeDates.length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Scan Results</Text>
        <Text style={styles.subtitle}>
          {totalResults} code{totalResults !== 1 ? 's' : ''} detected
        </Text>
        <Text style={styles.timestamp}>
          {scanResult.timestamp.toLocaleString()}
        </Text>
      </View>

      <ScrollView style={styles.resultsContainer} showsVerticalScrollIndicator={false}>
        {renderResultSection(
          'Expiration Dates',
          scanResult.expirationDates,
          CODE_TYPE_COLORS.expirationDate
        )}
        {renderResultSection(
          'Best Before Dates',
          scanResult.bestBeforeDates,
          CODE_TYPE_COLORS.bestBeforeDate
        )}
        {renderResultSection(
          'Manufacturing Dates',
          scanResult.manufacturingDates,
          CODE_TYPE_COLORS.manufacturingDate
        )}
        {renderResultSection(
          'Batch Codes',
          scanResult.batchCodes,
          CODE_TYPE_COLORS.batchCode
        )}
        {renderResultSection(
          'Product Codes',
          scanResult.productCodes,
          CODE_TYPE_COLORS.productCode
        )}
      </ScrollView>

      {onSaveResults && (
        <View style={styles.footer}>
          <TouchableOpacity style={styles.saveButton} onPress={onSaveResults}>
            <Text style={styles.saveButtonText}>Save Results</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6c757d',
    marginBottom: 8,
  },
  timestamp: {
    fontSize: 14,
    color: '#adb5bd',
  },
  resultsContainer: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionIndicator: {
    width: 4,
    height: 20,
    borderRadius: 2,
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    flex: 1,
  },
  sectionCount: {
    fontSize: 14,
    color: '#6c757d',
    fontWeight: '500',
  },
  resultItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resultTypeIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  resultTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
  },
  resultActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#e9ecef',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#495057',
  },
  deleteButton: {
    backgroundColor: '#f8d7da',
  },
  deleteButtonText: {
    color: '#721c24',
  },
  resultText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212529',
    marginBottom: 12,
    fontFamily: 'monospace',
  },
  resultFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  confidenceText: {
    fontSize: 12,
    color: '#6c757d',
  },
  timestampText: {
    fontSize: 12,
    color: '#adb5bd',
  },
  footer: {
    padding: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  saveButton: {
    backgroundColor: '#007bff',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#6c757d',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 16,
    color: '#adb5bd',
    textAlign: 'center',
    lineHeight: 22,
  },
});
