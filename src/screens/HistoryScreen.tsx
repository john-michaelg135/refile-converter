import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import {
  Appbar,
  Searchbar,
  Snackbar,
  Dialog,
  Portal,
  Button,
  Text,
  useTheme,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { EmptyState, HistoryItem } from '@/components';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectAllConversions,
  removeConversion,
  clearHistory,
} from '@/store/conversionsSlice';
import { sharePdf } from '@/services/shareService';
import type { RootStackParamList } from '@/app/navigationTypes';
import type { ConversionRecord } from '@/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HistoryScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const conversions = useAppSelector(selectAllConversions);

  const [searchQuery, setSearchQuery] = useState('');
  const [snackMessage, setSnackMessage] = useState('');
  const [snackVisible, setSnackVisible] = useState(false);
  const [clearDialogVisible, setClearDialogVisible] = useState(false);

  const filteredConversions = searchQuery
    ? conversions.filter((c) =>
        c.filename.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : conversions;

  const handlePress = useCallback(
    (record: ConversionRecord) => {
      if (record.status === 'completed') {
        navigation.navigate('Preview', { record });
      }
    },
    [navigation]
  );

  const handleShare = useCallback(async (record: ConversionRecord) => {
    try {
      const pdfFilename = record.filename.replace('.docx', '.pdf');
      await sharePdf(record.pdfPath, pdfFilename);
    } catch (err: any) {
      if (!err.message?.includes('User did not share')) {
        setSnackMessage('Failed to share');
        setSnackVisible(true);
      }
    }
  }, []);

  const handleDelete = useCallback(
    (record: ConversionRecord) => {
      Alert.alert('Delete Record', `Remove "${record.filename}" from history?`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            dispatch(removeConversion(record.id));
            setSnackMessage('Record removed');
            setSnackVisible(true);
          },
        },
      ]);
    },
    [dispatch]
  );

  const handleClearAll = useCallback(() => {
    dispatch(clearHistory());
    setClearDialogVisible(false);
    setSnackMessage('History cleared');
    setSnackVisible(true);
  }, [dispatch]);

  const renderItem = useCallback(
    ({ item }: { item: ConversionRecord }) => (
      <HistoryItem
        record={item}
        onPress={() => handlePress(item)}
        onShare={() => handleShare(item)}
        onDelete={() => handleDelete(item)}
      />
    ),
    [handlePress, handleShare, handleDelete]
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header elevated>
        <Appbar.Content title="History" titleStyle={styles.appBarTitle} />
        {conversions.length > 0 && (
          <Appbar.Action
            icon="delete-sweep"
            onPress={() => setClearDialogVisible(true)}
          />
        )}
      </Appbar.Header>

      {conversions.length > 0 && (
        <Searchbar
          placeholder="Search conversions..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />
      )}

      {conversions.length === 0 ? (
        <EmptyState
          icon="history"
          title="No Conversions Yet"
          description="Your conversion history will appear here after you convert your first document"
        />
      ) : filteredConversions.length === 0 ? (
        <EmptyState
          icon="magnify"
          title="No Results"
          description={`No conversions found matching "${searchQuery}"`}
        />
      ) : (
        <FlatList
          data={filteredConversions}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
        />
      )}

      <Portal>
        <Dialog visible={clearDialogVisible} onDismiss={() => setClearDialogVisible(false)}>
          <Dialog.Title>Clear History</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              Remove all {conversions.length} records? PDF files won't be deleted.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setClearDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleClearAll} textColor={theme.colors.error}>Clear All</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Snackbar visible={snackVisible} onDismiss={() => setSnackVisible(false)} duration={3000}>
        {snackMessage}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appBarTitle: { fontWeight: '700' },
  searchBar: { marginHorizontal: 16, marginTop: 8, marginBottom: 4, borderRadius: 12 },
  list: { paddingTop: 8, paddingBottom: 16 },
});
