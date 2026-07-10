import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Text as RNText } from 'react-native';
import {
  Appbar,
  SegmentedButtons,
  Text,
  Snackbar,
  useTheme,
} from 'react-native-paper';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';

import { sharePdf, savePdfToDownloads } from '@/services/shareService';
import type { RootStackParamList } from '@/app/navigationTypes';

// react-native-pdf may not have its native module available
let Pdf: any = null;
try {
  Pdf = require('react-native-pdf').default;
} catch (e) {
  // PDF viewer not available
}

type PreviewRouteProp = RouteProp<RootStackParamList, 'Preview'>;

export default function PreviewScreen() {
  const theme = useTheme();
  const route = useRoute<PreviewRouteProp>();
  const navigation = useNavigation();
  const { record } = route.params;

  const [viewMode, setViewMode] = useState('pdf');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [snackMessage, setSnackMessage] = useState('');
  const [snackVisible, setSnackVisible] = useState(false);

  const handleShare = useCallback(async () => {
    try {
      const pdfFilename = record.filename.replace('.docx', '.pdf');
      await sharePdf(record.pdfPath, pdfFilename);
    } catch (err: any) {
      if (!err.message?.includes('User did not share')) {
        setSnackMessage('Failed to share PDF');
        setSnackVisible(true);
      }
    }
  }, [record]);

  const handleSaveToDownloads = useCallback(async () => {
    try {
      const pdfFilename = record.filename.replace('.docx', '.pdf');
      const savedPath = await savePdfToDownloads(record.pdfPath, pdfFilename);
      setSnackMessage(`Saved to Downloads: ${pdfFilename}`);
      setSnackVisible(true);
    } catch (err: any) {
      setSnackMessage('Failed to save to Downloads');
      setSnackVisible(true);
    }
  }, [record]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Custom App Bar */}
      <Appbar.Header elevated>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content
          title={record.filename.replace('.docx', '.pdf')}
          subtitle={totalPages > 0 ? `Page ${currentPage} of ${totalPages}` : undefined}
        />
        <Appbar.Action icon="share-variant" onPress={handleShare} accessibilityLabel="Share PDF" />
        <Appbar.Action icon="download" onPress={handleSaveToDownloads} accessibilityLabel="Save to Downloads" />
      </Appbar.Header>

      {/* View Mode Toggle */}
      <View style={styles.segmentContainer}>
        <SegmentedButtons
          value={viewMode}
          onValueChange={setViewMode}
          buttons={[
            { value: 'pdf', label: 'PDF Preview', icon: 'file-pdf-box' },
            { value: 'info', label: 'Details', icon: 'information-outline' },
          ]}
          style={styles.segmentedButtons}
        />
      </View>

      {/* Content */}
      {viewMode === 'pdf' && (
        <View style={styles.pdfContainer}>
          {Pdf ? (
            <Pdf
              source={{ uri: record.pdfPath }}
              style={styles.pdf}
              onLoadComplete={(numberOfPages: number) => {
                setTotalPages(numberOfPages);
              }}
              onPageChanged={(page: number) => {
                setCurrentPage(page);
              }}
              onError={(_error: any) => {
                setSnackMessage('Failed to load PDF');
                setSnackVisible(true);
              }}
              enablePaging={true}
              horizontal={false}
              fitPolicy={0}
              spacing={8}
            />
          ) : (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <Text variant="bodyLarge">PDF viewer not available</Text>
              <Text variant="bodySmall">File saved at: {record.pdfPath}</Text>
            </View>
          )}
        </View>
      )}

      {viewMode === 'info' && (
        <View style={styles.infoContainer}>
          <View style={styles.infoSection}>
            <Text variant="labelLarge" style={{ color: theme.colors.primary }}>
              Document Information
            </Text>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                Original File
              </Text>
              <Text variant="bodyMedium">{record.filename}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                Original Size
              </Text>
              <Text variant="bodyMedium">{(record.fileSize / 1024).toFixed(1)} KB</Text>
            </View>
            {record.pdfSize && (
              <View style={styles.infoRow}>
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                  PDF Size
                </Text>
                <Text variant="bodyMedium">{(record.pdfSize / 1024).toFixed(1)} KB</Text>
              </View>
            )}
            {totalPages > 0 && (
              <View style={styles.infoRow}>
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                  Pages
                </Text>
                <Text variant="bodyMedium">{totalPages}</Text>
              </View>
            )}
          </View>

          <View style={styles.infoSection}>
            <Text variant="labelLarge" style={{ color: theme.colors.primary }}>
              Conversion Settings
            </Text>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                Page Size
              </Text>
              <Text variant="bodyMedium">{record.options.pageSize}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                Orientation
              </Text>
              <Text variant="bodyMedium">{record.options.orientation}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                Margins
              </Text>
              <Text variant="bodyMedium">{record.options.margins}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                Quality
              </Text>
              <Text variant="bodyMedium">{record.options.quality}</Text>
            </View>
          </View>

          {record.duration && (
            <View style={styles.infoSection}>
              <Text variant="labelLarge" style={{ color: theme.colors.primary }}>
                Performance
              </Text>
              <View style={styles.infoRow}>
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                  Conversion Time
                </Text>
                <Text variant="bodyMedium">{(record.duration / 1000).toFixed(2)}s</Text>
              </View>
              <View style={styles.infoRow}>
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                  Converted On
                </Text>
                <Text variant="bodyMedium">
                  {new Date(record.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </View>
          )}
        </View>
      )}

      <Snackbar
        visible={snackVisible}
        onDismiss={() => setSnackVisible(false)}
        duration={3000}
      >
        {snackMessage}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  segmentContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  segmentedButtons: {
    borderRadius: 12,
  },
  pdfContainer: {
    flex: 1,
    paddingHorizontal: 8,
  },
  pdf: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  infoContainer: {
    flex: 1,
    padding: 16,
    gap: 16,
  },
  infoSection: {
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
});
