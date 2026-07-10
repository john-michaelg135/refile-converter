import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, useTheme, Surface } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { v4 as uuidv4 } from 'uuid';

import { DocxWebView, ConversionProgress } from '@/components';
import {
  convertDocxHtmlToPdf,
  convertDocxToHtml,
  convertHtmlFileToPdf,
  convertPdfToDocx,
} from '@/services/converter';
import type { ConversionProgress as ConversionProgressType } from '@/services/converter';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addConversion, updateConversionStatus } from '@/store/conversionsSlice';
import { selectPdfOptions } from '@/store/settingsSlice';
import type { RootStackParamList, ConversionFormat } from '@/app/navigationTypes';
import type { ConversionRecord } from '@/types';

type ConvertRouteProp = RouteProp<RootStackParamList, 'Convert'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function ConvertScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ConvertRouteProp>();
  const dispatch = useAppDispatch();
  const pdfOptions = useAppSelector(selectPdfOptions);

  const { file, format } = route.params;
  const conversionIdRef = useRef<string>(uuidv4());
  const startTimeRef = useRef<number>(Date.now());

  const [progress, setProgress] = useState<ConversionProgressType>({
    stage: 'reading',
    progress: 0,
    message: 'Reading document...',
  });
  const [error, setError] = useState<string>('');
  const [isComplete, setIsComplete] = useState(false);
  const [outputRecord, setOutputRecord] = useState<ConversionRecord | null>(null);

  // Whether this format needs the WebView (docx parsing)
  const needsWebView = format === 'word-to-pdf' || format === 'word-to-html';

  const getTargetExt = (): string => {
    switch (format) {
      case 'word-to-pdf': return '.pdf';
      case 'word-to-html': return '.html';
      case 'html-to-pdf': return '.pdf';
      case 'pdf-to-word': return '.docx';
      default: return '.pdf';
    }
  };

  // Create conversion record on mount
  useEffect(() => {
    const record: ConversionRecord = {
      id: conversionIdRef.current,
      filename: file.name,
      sourcePath: file.path,
      pdfPath: '',
      fileSize: file.size,
      status: 'converting',
      createdAt: new Date().toISOString(),
      options: pdfOptions,
    };
    dispatch(addConversion(record));
    setOutputRecord(record);

    // For non-WebView formats, start conversion immediately
    if (!needsWebView) {
      runDirectConversion();
    }
  }, []);

  /**
   * Direct conversion for formats that don't need WebView (html-to-pdf, pdf-to-word)
   */
  const runDirectConversion = useCallback(async () => {
    try {
      let result: { filePath: string; fileSize: number };

      if (format === 'html-to-pdf') {
        result = await convertHtmlFileToPdf(file.path, file.name, pdfOptions, setProgress);
      } else if (format === 'pdf-to-word') {
        result = await convertPdfToDocx(file.path, file.name, setProgress);
      } else {
        throw new Error(`Unsupported direct format: ${format}`);
      }

      const duration = Date.now() - startTimeRef.current;

      dispatch(
        updateConversionStatus({
          id: conversionIdRef.current,
          status: 'completed',
          pdfPath: result.filePath,
          pdfSize: result.fileSize,
          completedAt: new Date().toISOString(),
          duration,
        })
      );

      setOutputRecord((prev) =>
        prev ? { ...prev, status: 'completed', pdfPath: result.filePath, pdfSize: result.fileSize, duration } : null
      );
      setIsComplete(true);
    } catch (err: any) {
      const errorMsg = err.message || 'Conversion failed';
      setError(errorMsg);
      dispatch(updateConversionStatus({ id: conversionIdRef.current, status: 'failed', error: errorMsg }));
    }
  }, [file, format, pdfOptions, dispatch]);

  /**
   * WebView callback: DOCX parsed successfully → proceed with conversion
   */
  const handleDocxSuccess = useCallback(
    async (html: string, css: string) => {
      try {
        setProgress({ stage: 'parsing', progress: 40, message: 'Document parsed successfully' });

        let result: { filePath: string; fileSize: number };

        if (format === 'word-to-pdf') {
          result = await convertDocxHtmlToPdf(html, css, file.name, pdfOptions, setProgress);
        } else if (format === 'word-to-html') {
          result = await convertDocxToHtml(html, css, file.name, setProgress);
        } else {
          throw new Error(`Unexpected WebView format: ${format}`);
        }

        const duration = Date.now() - startTimeRef.current;

        dispatch(
          updateConversionStatus({
            id: conversionIdRef.current,
            status: 'completed',
            pdfPath: result.filePath,
            pdfSize: result.fileSize,
            completedAt: new Date().toISOString(),
            duration,
          })
        );

        setOutputRecord((prev) =>
          prev ? { ...prev, status: 'completed', pdfPath: result.filePath, pdfSize: result.fileSize, duration } : null
        );
        setIsComplete(true);
      } catch (err: any) {
        const errorMsg = err.message || 'Conversion failed';
        setError(errorMsg);
        dispatch(updateConversionStatus({ id: conversionIdRef.current, status: 'failed', error: errorMsg }));
      }
    },
    [file.name, format, pdfOptions, dispatch]
  );

  const handleDocxError = useCallback(
    (errorMsg: string) => {
      setError(errorMsg);
      dispatch(updateConversionStatus({ id: conversionIdRef.current, status: 'failed', error: errorMsg }));
    },
    [dispatch]
  );

  const handleDocxReady = useCallback(() => {
    setProgress({ stage: 'parsing', progress: 20, message: 'Parsing document structure...' });
  }, []);

  const handleViewResult = useCallback(() => {
    if (outputRecord && outputRecord.status === 'completed') {
      navigation.navigate('Preview', { record: outputRecord });
    }
  }, [outputRecord, navigation]);

  const handleGoHome = useCallback(() => {
    navigation.navigate('MainTabs');
  }, [navigation]);

  const targetExt = getTargetExt();
  const outputFilename = file.name.replace(/\.[^/.]+$/, targetExt);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Hidden WebView for DOCX parsing (only for word-to-* formats) */}
      {needsWebView && (
        <DocxWebView
          filePath={file.path}
          onSuccess={handleDocxSuccess}
          onError={handleDocxError}
          onReady={handleDocxReady}
          visible={false}
        />
      )}

      <View style={styles.content}>
        {/* Progress */}
        {!isComplete && !error && (
          <ConversionProgress progress={progress} filename={file.name} />
        )}

        {/* Success */}
        {isComplete && (
          <Surface style={[styles.successCard, { backgroundColor: theme.colors.elevation.level2 }]} elevation={2}>
            <Text style={{ fontSize: 48 }}>✅</Text>
            <Text variant="headlineSmall" style={styles.successTitle}>
              Conversion Complete!
            </Text>
            <Text variant="bodyMedium" style={[styles.successSubtitle, { color: theme.colors.onSurfaceVariant }]}>
              {outputFilename} has been saved
            </Text>
            {outputRecord?.duration && (
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Completed in {(outputRecord.duration / 1000).toFixed(1)}s
              </Text>
            )}
            <View style={styles.successActions}>
              {format === 'word-to-pdf' || format === 'html-to-pdf' ? (
                <Button mode="contained" icon="eye" onPress={handleViewResult} style={styles.actionButton}>
                  Preview PDF
                </Button>
              ) : (
                <Button mode="contained" icon="check" onPress={handleGoHome} style={styles.actionButton}>
                  Done
                </Button>
              )}
              <Button mode="outlined" icon="home" onPress={handleGoHome} style={styles.actionButton}>
                Back to Home
              </Button>
            </View>
          </Surface>
        )}

        {/* Error */}
        {error && (
          <Surface style={[styles.errorCard, { backgroundColor: theme.colors.errorContainer }]} elevation={2}>
            <Text style={{ fontSize: 48 }}>❌</Text>
            <Text variant="headlineSmall" style={[styles.errorTitle, { color: theme.colors.onErrorContainer }]}>
              Conversion Failed
            </Text>
            <Text variant="bodyMedium" style={[styles.errorMessage, { color: theme.colors.onErrorContainer }]}>
              {error}
            </Text>
            <Button
              mode="contained"
              icon="reload"
              onPress={handleGoHome}
              style={styles.actionButton}
              buttonColor={theme.colors.error}
              textColor={theme.colors.onError}
            >
              Try Again
            </Button>
          </Surface>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 16 },
  successCard: { padding: 32, borderRadius: 24, alignItems: 'center' },
  successTitle: { fontWeight: '600', marginTop: 16, marginBottom: 8 },
  successSubtitle: { marginBottom: 4 },
  successActions: { marginTop: 24, width: '100%', gap: 12 },
  actionButton: { borderRadius: 24 },
  errorCard: { padding: 32, borderRadius: 24, alignItems: 'center' },
  errorTitle: { fontWeight: '600', marginTop: 16, marginBottom: 8 },
  errorMessage: { textAlign: 'center', marginBottom: 24 },
});
