import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  ActionSheetIOS,
  Platform,
  Modal,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useArtworks } from '../hooks/useArtworks';
import { ArtworkGridItem } from '../components/ArtworkGridItem';
import { SORT_OPTIONS } from '../models/Artwork';
import type { Artwork, ArtworkSort } from '../models/Artwork';
import type { RootStackParamList } from '../../App';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type CollectionNavProp = NativeStackNavigationProp<
  RootStackParamList,
  'Collection'
>;

function computeVisiblePages(currentPage: number, totalPages: number): number[] {
  if (totalPages <= 1) { return [1]; }

  const pages: number[] = [];

  pages.push(1);

  if (currentPage > 3) {
    pages.push(-1); // ellipsis
  }

  const rangeStart = Math.max(2, currentPage - 1);
  const rangeEnd = Math.min(totalPages - 1, currentPage + 1);

  for (let p = rangeStart; p <= rangeEnd; p++) {
    if (p > 1 && p < totalPages) {
      pages.push(p);
    }
  }

  if (currentPage < totalPages - 2) {
    pages.push(-1); // ellipsis
  }

  if (totalPages > 1) {
    pages.push(totalPages);
  }

  return pages;
}

export function CollectionScreen() {
  const navigation = useNavigation<CollectionNavProp>();
  const vm = useArtworks();
  const insets = useSafeAreaInsets();
  const [sortModalVisible, setSortModalVisible] = React.useState(false);
  const initialLoadDone = useRef(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      vm.loadInitial();
    }
  }, []);

  function handleSort() {
    if (Platform.OS === 'ios') {
      const options = [...SORT_OPTIONS.map(o => o.label), 'Cancel'];
      ActionSheetIOS.showActionSheetWithOptions(
        { options, cancelButtonIndex: options.length - 1 },
        index => {
          if (index < SORT_OPTIONS.length) {
            vm.applySort(SORT_OPTIONS[index].value, vm.currentSearchQuery);
          }
        },
      );
    } else {
      setSortModalVisible(true);
    }
  }

  const renderItem = ({ item, index }: { item: Artwork; index: number }) => {
    const isLeftColumn = index % 2 === 0;
    return (
      <TouchableOpacity
        style={[
          styles.gridItem,
          isLeftColumn ? styles.gridItemLeft : styles.gridItemRight,
        ]}
        onPress={() => navigation.navigate('ArtworkDetail', { artwork: item })}
        activeOpacity={0.7}
      >
        <ArtworkGridItem artwork={item} />
      </TouchableOpacity>
    );
  };

  const header = (
    <View style={{ paddingTop: insets.top }}>
      {/* Title */}
      <Text style={styles.title}>COLLECTION</Text>

      {/* Search bar */}
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search artists or works"
          placeholderTextColor="#999"
          value={vm.searchText}
          onChangeText={vm.setSearchText}
          returnKeyType="go"
          onSubmitEditing={() => vm.search(vm.searchText, vm.sort)}
          blurOnSubmit={false}
        />
        <TouchableOpacity
          style={styles.goButton}
          onPress={() => vm.search(vm.searchText, vm.sort)}
        >
          <Text style={styles.goButtonText}>GO</Text>
        </TouchableOpacity>
      </View>

      {/* Count + Sort row */}
      <View style={styles.countSortRow}>
        {vm.totalCount > 0 ? (
          <Text style={styles.countText}>
            {vm.totalCount.toLocaleString()} works
          </Text>
        ) : (
          <View />
        )}
        <TouchableOpacity onPress={handleSort} style={styles.sortButton}>
          <Text style={styles.sortButtonText}>SORT ▾</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const showPagination =
    !vm.isLoading && !vm.errorMessage && vm.artworks.length > 0;

  const footer = showPagination ? (
    <View style={styles.pagination}>
      <TouchableOpacity
        onPress={() =>
          vm.goToPage(
            vm.currentPage - 1,
            vm.currentPage,
            vm.totalPages,
            vm.currentSearchQuery,
            vm.sort,
          )
        }
        disabled={!vm.hasPreviousPage}
        style={styles.pageChevron}
      >
        <Text
          style={[
            styles.chevronText,
            !vm.hasPreviousPage && styles.disabled,
          ]}
        >
          ‹
        </Text>
      </TouchableOpacity>

      {computeVisiblePages(vm.currentPage, vm.totalPages).map(
        (page, idx) => {
          if (page === -1) {
            return (
              <Text key={`ellipsis-${idx}`} style={styles.ellipsis}>
                –
              </Text>
            );
          }
          const isActive = page === vm.currentPage;
          return (
            <TouchableOpacity
              key={page}
              onPress={() =>
                vm.goToPage(
                  page,
                  vm.currentPage,
                  vm.totalPages,
                  vm.currentSearchQuery,
                  vm.sort,
                )
              }
              style={[styles.pageButton, isActive && styles.pageButtonActive]}
            >
              <Text
                style={[
                  styles.pageButtonText,
                  isActive && styles.pageButtonTextActive,
                ]}
              >
                {page}
              </Text>
            </TouchableOpacity>
          );
        },
      )}

      <TouchableOpacity
        onPress={() =>
          vm.goToPage(
            vm.currentPage + 1,
            vm.currentPage,
            vm.totalPages,
            vm.currentSearchQuery,
            vm.sort,
          )
        }
        disabled={!vm.hasNextPage}
        style={styles.pageChevron}
      >
        <Text
          style={[styles.chevronText, !vm.hasNextPage && styles.disabled]}
        >
          ›
        </Text>
      </TouchableOpacity>
    </View>
  ) : null;

  const emptyComponent =
    vm.isLoading ? (
      <ActivityIndicator size="large" color="#000" style={styles.loader} />
    ) : vm.errorMessage ? (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Unable to load artworks</Text>
        <Text style={styles.errorMessage}>{vm.errorMessage}</Text>
        <TouchableOpacity onPress={() => vm.loadInitial(vm.sort)}>
          <Text style={styles.retryText}>RETRY</Text>
        </TouchableOpacity>
      </View>
    ) : null;

  return (
    <View style={styles.container}>
      <FlatList
        data={vm.artworks}
        keyExtractor={item => item.id}
        numColumns={2}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        ListEmptyComponent={emptyComponent}
        contentContainerStyle={styles.listContent}
      />

      {/* Android sort modal */}
      {Platform.OS === 'android' && (
        <Modal
          visible={sortModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setSortModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setSortModalVisible(false)}
          >
            <SafeAreaView style={styles.modalSheet}>
              {SORT_OPTIONS.map(option => (
                <TouchableOpacity
                  key={option.value}
                  style={styles.modalOption}
                  onPress={() => {
                    setSortModalVisible(false);
                    vm.applySort(option.value, vm.currentSearchQuery);
                  }}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      vm.sort === option.value && styles.modalOptionActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </SafeAreaView>
          </TouchableOpacity>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  listContent: {
    paddingHorizontal: 12,
  },
  title: {
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 1,
    paddingHorizontal: 4,
    paddingTop: 20,
    paddingBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    height: 40,
    borderWidth: 1,
    borderColor: '#ccc',
    marginHorizontal: 4,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#000',
  },
  goButton: {
    backgroundColor: '#000',
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  countSortRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingTop: 16,
    paddingBottom: 8,
  },
  countText: {
    fontSize: 11,
    color: '#666',
  },
  sortButton: {
    padding: 4,
  },
  sortButtonText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  gridItem: {
    flex: 1,
    marginBottom: 24,
  },
  gridItemLeft: {
    marginRight: 8,
  },
  gridItemRight: {
    marginLeft: 8,
  },
  loader: {
    marginVertical: 60,
  },
  errorContainer: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  errorTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 40,
    paddingTop: 8,
  },
  pageChevron: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chevronText: {
    fontSize: 24,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.25,
  },
  pageButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageButtonActive: {
    backgroundColor: '#000',
  },
  pageButtonText: {
    fontSize: 14,
  },
  pageButtonTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  ellipsis: {
    width: 44,
    height: 44,
    textAlign: 'center',
    textAlignVertical: 'center',
    lineHeight: 44,
    color: '#666',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#fff',
    paddingVertical: 8,
  },
  modalOption: {
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  modalOptionText: {
    fontSize: 16,
    color: '#000',
  },
  modalOptionActive: {
    fontWeight: '700',
  },
});
