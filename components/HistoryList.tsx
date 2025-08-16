import { StorageService } from '@/services/StorageService';
import { ScanHistoryItem } from '@/types';
import { CODE_TYPE_COLORS, CODE_TYPE_LABELS } from '@/utils/constants';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface HistoryListProps {
  onItemPress?: (item: ScanHistoryItem) => void;
  onRefresh?: () => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({
  onItemPress,
  onRefresh,
}) => {
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [filteredHistory, setFilteredHistory] = useState<ScanHistoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      const data = await StorageService.getScanHistory();
      setHistory(data);
      setFilteredHistory(data);
    } catch (error) {
      console.error('Error loading history:', error);
      Alert.alert('Error', 'Failed to load scan history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
    onRefresh?.();
  }, [loadHistory, onRefresh]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    filterHistory(query, selectedFilter);
  }, [selectedFilter]);

  const handleFilterChange = useCallback((filter: string) => {
    setSelectedFilter(filter);
    filterHistory(searchQuery, filter);
  }, [searchQuery]);

  const filterHistory = useCallback((query: string, filter: string) => {
    let filtered = history;

    // Apply search filter
    if (query.trim()) {
      filtered = filtered.filter(item => {
        const searchText = query.toLowerCase();
        return (
          item.result.expirationDates.some(r => r.text.toLowerCase().includes(searchText)) ||
          item.result.batchCodes.some(r => r.text.toLowerCase().includes(searchText)) ||
          item.result.productCodes.some(r => r.text.toLowerCase().includes(searchText)) ||
          item.result.manufacturingDates.some(r => r.text.toLowerCase().includes(searchText)) ||
          item.result.bestBeforeDates.some(r => r.text.toLowerCase().includes(searchText))
        );
      });
    }

    // Apply type filter
    if (filter !== 'all') {
      filtered = filtered.filter(item => {
        switch (filter) {
          case 'expirationDate':
            return item.result.expirationDates.length > 0;
          case 'batchCode':
            return item.result.batchCodes.length > 0;
          case 'productCode':
            return item.result.productCodes.length > 0;
          case 'manufacturingDate':
            return item.result.manufacturingDates.length > 0;
          case 'bestBeforeDate':
            return item.result.bestBeforeDates.length > 0;
          default:
            return true;
        }
      });
    }

    setFilteredHistory(filtered);
  }, [history]);

  const handleDeleteItem = useCallback(async (item: ScanHistoryItem) => {
    Alert.alert(
      'Delete Scan',
      'Are you sure you want to delete this scan result?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await StorageService.deleteScanHistoryItem(item.id);
              await loadHistory();
              Alert.alert('Success', 'Scan result deleted successfully.');
            } catch (error) {
              console.error('Error deleting item:', error);
              Alert.alert('Error', 'Failed to delete scan result.');
            }
          },
        },
      ]
    );
  }, [loadHistory]);

  const handleClearHistory = useCallback(async () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all scan history? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await StorageService.clearScanHistory();
              await loadHistory();
              Alert.alert('Success', 'Scan history cleared successfully.');
            } catch (error) {
              console.error('Error clearing history:', error);
              Alert.alert('Error', 'Failed to clear scan history.');
            }
          },
        },
      ]
    );
  }, [loadHistory]);

  const renderHistoryItem = useCallback(({ item }: { item: ScanHistoryItem }) => {
    const totalResults = 
      item.result.expirationDates.length +
      item.result.batchCodes.length +
      item.result.productCodes.length +
      item.result.manufacturingDates.length +
      item.result.bestBeforeDates.length;

    const getPrimaryResult = (): string => {
      if (item.result.expirationDates.length > 0) {
        return item.result.expirationDates[0].text;
      }
      if (item.result.bestBeforeDates.length > 0) {
        return item.result.bestBeforeDates[0].text;
      }
      if (item.result.batchCodes.length > 0) {
        return item.result.batchCodes[0].text;
      }
      if (item.result.manufacturingDates.length > 0) {
        return item.result.manufacturingDates[0].text;
      }
      if (item.result.productCodes.length > 0) {
        return item.result.productCodes[0].text;
      }
      return 'No codes detected';
    };

    return (
      <TouchableOpacity
        style={styles.historyItem}
        onPress={() => onItemPress?.(item)}
      >
        <View style={styles.itemHeader}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{getPrimaryResult()}</Text>
            <Text style={styles.itemSubtitle}>
              {totalResults} code{totalResults !== 1 ? 's' : ''} detected
            </Text>
          </View>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteItem(item)}
          >
            <Ionicons name="trash-outline" size={20} color="#dc3545" />
          </TouchableOpacity>
        </View>

        <View style={styles.itemDetails}>
          <Text style={styles.itemDate}>
            {item.createdAt.toLocaleDateString()} at {item.createdAt.toLocaleTimeString()}
          </Text>
          
          <View style={styles.codeTypesContainer}>
            {item.result.expirationDates.length > 0 && (
              <View style={styles.codeTypeTag}>
                <View
                  style={[
                    styles.codeTypeDot,
                    { backgroundColor: CODE_TYPE_COLORS.expirationDate },
                  ]}
                />
                <Text style={styles.codeTypeText}>
                  {item.result.expirationDates.length} Exp
                </Text>
              </View>
            )}
            
            {item.result.batchCodes.length > 0 && (
              <View style={styles.codeTypeTag}>
                <View
                  style={[
                    styles.codeTypeDot,
                    { backgroundColor: CODE_TYPE_COLORS.batchCode },
                  ]}
                />
                <Text style={styles.codeTypeText}>
                  {item.result.batchCodes.length} Batch
                </Text>
              </View>
            )}
            
            {item.result.productCodes.length > 0 && (
              <View style={styles.codeTypeTag}>
                <View
                  style={[
                    styles.codeTypeDot,
                    { backgroundColor: CODE_TYPE_COLORS.productCode },
                  ]}
                />
                <Text style={styles.codeTypeText}>
                  {item.result.productCodes.length} Product
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [onItemPress, handleDeleteItem]);

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="document-outline" size={64} color="#adb5bd" />
      <Text style={styles.emptyTitle}>No Scan History</Text>
      <Text style={styles.emptySubtitle}>
        Your scanned food container codes will appear here
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading scan history...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search and Filter Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#6c757d" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search codes..."
            value={searchQuery}
            onChangeText={handleSearch}
            placeholderTextColor="#adb5bd"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => handleSearch('')}
            >
              <Ionicons name="close-circle" size={20} color="#6c757d" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['all', 'expirationDate', 'batchCode', 'productCode', 'manufacturingDate', 'bestBeforeDate'].map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterTab,
                selectedFilter === filter && styles.filterTabActive,
              ]}
              onPress={() => handleFilterChange(filter)}
            >
              <Text
                style={[
                  styles.filterTabText,
                  selectedFilter === filter && styles.filterTabTextActive,
                ]}
              >
                {filter === 'all' ? 'All' : CODE_TYPE_LABELS[filter as keyof typeof CODE_TYPE_LABELS]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* History List */}
      <FlatList
        data={filteredHistory}
        renderItem={renderHistoryItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
      />

      {/* Clear History Button */}
      {history.length > 0 && (
        <View style={styles.clearHistoryContainer}>
          <TouchableOpacity
            style={styles.clearHistoryButton}
            onPress={handleClearHistory}
          >
            <Ionicons name="trash-outline" size={20} color="#dc3545" />
            <Text style={styles.clearHistoryText}>Clear All History</Text>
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
  searchContainer: {
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#212529',
  },
  clearButton: {
    padding: 4,
  },
  filterContainer: {
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
  },
  filterTabActive: {
    backgroundColor: '#007bff',
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6c757d',
  },
  filterTabTextActive: {
    color: 'white',
  },
  listContainer: {
    padding: 16,
    flexGrow: 1,
  },
  historyItem: {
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
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  itemSubtitle: {
    fontSize: 14,
    color: '#6c757d',
  },
  deleteButton: {
    padding: 8,
  },
  itemDetails: {
    gap: 8,
  },
  itemDate: {
    fontSize: 12,
    color: '#adb5bd',
  },
  codeTypesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  codeTypeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  codeTypeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  codeTypeText: {
    fontSize: 12,
    color: '#6c757d',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#6c757d',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#adb5bd',
    textAlign: 'center',
    lineHeight: 22,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6c757d',
  },
  clearHistoryContainer: {
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  clearHistoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f8d7da',
  },
  clearHistoryText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
    color: '#721c24',
  },
});
