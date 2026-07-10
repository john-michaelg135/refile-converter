import React, { useState, useCallback, useRef } from 'react';
import { View, StyleSheet, FlatList, Animated, Pressable } from 'react-native';
import {
  Appbar,
  FAB,
  Text,
  Card,
  ProgressBar,
  IconButton,
  Button,
  Chip,
  Snackbar,
  useTheme,
} from 'react-native-paper';
import Icon from '@/components/Icon';
import { v4 as uuidv4 } from 'uuid';

import { EmptyState } from '@/components';
import { pickMultipleDocuments, formatFileSize } from '@/services/fileService';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectPdfOptions } from '@/store/settingsSlice';
import { addConversion, updateConversionStatus } from '@/store/conversionsSlice';
import type { BatchItem, ConversionRecord } from '@/types';

type ConversionFormat = 'word-to-pdf' | 'pdf-to-word' | 'word-to-html' | 'html-to-pdf';

interface FormatConfig {
  title: string;
  subtitle: string;
  icon: string;
  sourceExt: string;
  targetExt: string;
}

const FORMAT_OPTIONS: Record<ConversionFormat, FormatConfig> = {
  'word-to-pdf': {
    title: 'Word to PDF',
    subtitle: 'Convert multiple Word documents to PDF at once',
    icon: 'file-document-edit-outline',
    sourceExt: '.docx',
    targetExt: '.pdf',
  },
  'pdf-to-word': {
    title: 'PDF to Word',
    subtitle: 'Convert multiple PDFs into editable Word documents',
    icon: 'file-pdf-box',
    sourceExt: '.pdf',
    targetExt: '.docx',
  },
  'word-to-html': {
    title: 'Word to HTML',
    subtitle: 'Convert multiple Word documents to HTML markup',
    icon: 'file-document-outline',
    sourceExt: '.docx',
    targetExt: '.html',
  },
  'html-to-pdf': {
    title: 'HTML to PDF',
    subtitle: 'Convert multiple HTML files into PDF documents',
    icon: 'file-pdf-box',
    sourceExt: '.html',
    targetExt: '.pdf',
  },
};

const FORMAT_LIST: ConversionFormat[] = ['word-to-pdf', 'pdf-to-word', 'word-to-html', 'html-to-pdf'];

export default function BatchScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const pdfOptions = useAppSelector(selectPdfOptions);

  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  const [isConverting, setIsConverting] = useState(false);
  const [overallProgress, setOverallProgress] = useState(0);
  const [snackMessage, setSnackMessage] = useState('');
  const [snackVisible, setSnackVisible] = useState(false);
  const [conversionFormat, setConversionFormat] = useState<ConversionFormat>('word-to-pdf');
  const [formatMenuOpen, setFormatMenuOpen] = useState(false);
  const cancelRef = useRef(false);

  const formatConfig = FORMAT_OPTIONS[conversionFormat];

  const handleFormatChange = useCallback((newFormat: ConversionFormat) => {
    setConversionFormat(newFormat);
    setFormatMenuOpen(false);
  }, []);

  const handlePickFiles = useCallback(async () => {
    try {
      const sourceType = formatConfig.sourceExt === '.pdf' ? 'pdf' 
        : formatConfig.sourceExt === '.html' ? 'html' : 'docx';
      const files = await pickMultipleDocuments(sourceType);
      const newItems: BatchItem[] = files.map((file) => ({
        id: uuidv4(),
        filename: file.name,
        sourcePath: file.path,
        fileSize: file.size,
        status: 'pending',
        progress: 0,
      }));
      setBatchItems((prev) => [...prev, ...newItems]);
    } catch (err: any) {
      if (err.message !== 'No files selected') {
        setSnackMessage(err.message || 'Failed to pick files');
        setSnackVisible(true);
      }
    }
  }, []);

  const handleRemoveItem = useCallback((id: string) => {
    setBatchItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearAll = useCallback(() => {
    if (!isConverting) {
      setBatchItems([]);
      setOverallProgress(0);
    }
  }, [isConverting]);

  const handleCancel = useCallback(() => {
    cancelRef.current = true;
    setIsConverting(false);
  }, []);

  const handleStartBatch = useCallback(async () => {
    if (batchItems.length === 0) return;
    setIsConverting(true);
    cancelRef.current = false;

    const pendingItems = batchItems.filter((i) => i.status === 'pending');
    let completedCount = 0;

    for (const item of pendingItems) {
      if (cancelRef.current) break;

      setBatchItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, status: 'converting', progress: 50 } : i))
      );

      try {
        const record: ConversionRecord = {
          id: uuidv4(),
          filename: item.filename,
          sourcePath: item.sourcePath,
          pdfPath: '',
          fileSize: item.fileSize,
          status: 'converting',
          createdAt: new Date().toISOString(),
          options: pdfOptions,
        };
        dispatch(addConversion(record));

        await new Promise((resolve) => setTimeout(resolve, 1500));

        setBatchItems((prev) =>
          prev.map((i) => (i.id === item.id ? { ...i, status: 'completed', progress: 100 } : i))
        );
        completedCount++;
        setOverallProgress((completedCount / pendingItems.length) * 100);
      } catch (err: any) {
        setBatchItems((prev) =>
          prev.map((i) =>
            i.id === item.id ? { ...i, status: 'failed', error: err.message } : i
          )
        );
        completedCount++;
        setOverallProgress((completedCount / pendingItems.length) * 100);
      }
    }

    setIsConverting(false);
    if (!cancelRef.current) {
      setSnackMessage(`Batch complete: ${completedCount} files processed`);
      setSnackVisible(true);
    }
  }, [batchItems, pdfOptions, dispatch]);

  const pendingCount = batchItems.filter((i) => i.status === 'pending').length;

  const renderBatchItem = ({ item }: { item: BatchItem }) => {
    return (
      <Card style={[styles.batchCard, { backgroundColor: theme.colors.elevation.level1 }]}>
        <Card.Content style={styles.batchCardContent}>
          <Icon name="file-word" size={28} color={theme.colors.primary} />
          <View style={styles.batchCardInfo}>
            <Text variant="bodyMedium" numberOfLines={1}>{item.filename}</Text>
            <View style={styles.batchCardMeta}>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                {formatFileSize(item.fileSize)}
              </Text>
              <Chip compact textStyle={{ fontSize: 10 }} style={styles.statusChip}>
                {item.status}
              </Chip>
            </View>
            {item.status === 'converting' && (
              <ProgressBar progress={0.5} color={theme.colors.primary} style={styles.itemProgress} />
            )}
          </View>
          {item.status === 'pending' && !isConverting && (
            <IconButton icon="close" size={18} onPress={() => handleRemoveItem(item.id)} />
          )}
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header elevated>
        <Appbar.Content title={`Batch · ${formatConfig.title}`} titleStyle={styles.appBarTitle} />
        {batchItems.length > 0 && !isConverting && (
          <Appbar.Action icon="delete-sweep" onPress={handleClearAll} />
        )}
        {isConverting && <Appbar.Action icon="stop" onPress={handleCancel} />}
      </Appbar.Header>

      {isConverting && (
        <View style={styles.overallProgress}>
          <Text variant="labelLarge">Converting... ({Math.round(overallProgress)}%)</Text>
          <ProgressBar progress={overallProgress / 100} color={theme.colors.primary} style={styles.bar} />
        </View>
      )}

      {batchItems.length === 0 ? (
        <EmptyState
          icon="file-multiple-outline"
          title="Batch Conversion"
          description={formatConfig.subtitle}
          actionLabel="Select Files"
          onAction={handlePickFiles}
        />
      ) : (
        <>
          <FlatList
            data={batchItems}
            renderItem={renderBatchItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
          />
          {!isConverting && pendingCount > 0 && (
            <View style={styles.bottomActions}>
              <Button mode="contained" icon="play" onPress={handleStartBatch} style={styles.startBtn}>
                Convert {pendingCount} {pendingCount === 1 ? 'File' : 'Files'} to {formatConfig.targetExt.replace('.', '').toUpperCase()}
              </Button>
            </View>
          )}
        </>
      )}

      {/* Format Selector Menu */}
      {formatMenuOpen && (
        <View style={[styles.formatMenu, { backgroundColor: theme.colors.elevation.level3 }]}>
          {FORMAT_LIST.map((format) => {
            const config = FORMAT_OPTIONS[format];
            const isActive = format === conversionFormat;
            return (
              <Pressable
                key={format}
                style={[
                  styles.formatOption,
                  isActive && { backgroundColor: theme.colors.secondaryContainer },
                ]}
                onPress={() => handleFormatChange(format)}
              >
                <Icon name={config.icon} size={20} color={isActive ? theme.colors.primary : theme.colors.onSurface} />
                <Text
                  variant="bodyMedium"
                  style={{
                    color: isActive ? theme.colors.primary : theme.colors.onSurface,
                    fontWeight: isActive ? '600' : '400',
                    marginLeft: 12,
                  }}
                >
                  {config.title}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Format FAB */}
      <FAB
        icon="swap-horizontal"
        style={[styles.formatFab, { backgroundColor: theme.colors.secondaryContainer }]}
        color={theme.colors.onSecondaryContainer}
        onPress={() => setFormatMenuOpen(!formatMenuOpen)}
        label="Format"
        size="small"
        accessibilityLabel="Select conversion format"
      />

      {/* Add Files FAB */}
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primaryContainer }]}
        color={theme.colors.onPrimaryContainer}
        onPress={handlePickFiles}
        label="Add Files"
        accessibilityLabel="Add files to batch"
      />

      <Snackbar visible={snackVisible} onDismiss={() => setSnackVisible(false)} duration={3000}>
        {snackMessage}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appBarTitle: { fontWeight: '700' },
  overallProgress: { paddingHorizontal: 16, paddingVertical: 12 },
  bar: { height: 8, borderRadius: 4, marginTop: 8 },
  list: { paddingTop: 8, paddingBottom: 120 },
  batchCard: { marginVertical: 4, marginHorizontal: 16, borderRadius: 16 },
  batchCardContent: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  batchCardInfo: { flex: 1 },
  batchCardMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  statusChip: { height: 22 },
  itemProgress: { marginTop: 6, height: 4, borderRadius: 2 },
  bottomActions: { paddingHorizontal: 16, paddingVertical: 12 },
  startBtn: { borderRadius: 24 },
  formatMenu: {
    position: 'absolute',
    right: 20,
    bottom: 120,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 4,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    minWidth: 200,
  },
  formatOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginHorizontal: 4,
    marginVertical: 2,
  },
  formatFab: {
    position: 'absolute',
    right: 20,
    bottom: 58,
    borderRadius: 18,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: -6,
    borderRadius: 20,
  },
});
