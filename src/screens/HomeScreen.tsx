import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Animated,
  Pressable,
} from 'react-native';
import {
  Text,
  FAB,
  Appbar,
  Snackbar,
  useTheme,
  Surface,
  Button,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from '@/components/Icon';

import { FileCard, EmptyState } from '@/components';
import { pickDocument } from '@/services/fileService';
import { useAppSelector } from '@/store/hooks';
import { selectPdfOptions } from '@/store/settingsSlice';
import type { RootStackParamList } from '@/app/navigationTypes';
import type { FileInfo } from '@/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type ConversionFormat = 'word-to-pdf' | 'pdf-to-word' | 'word-to-html' | 'html-to-pdf';

interface FormatConfig {
  title: string;
  subtitle: string;
  icon: string;
  sourceExt: string;
  targetExt: string;
  appBarTitle: string;
}

const FORMAT_OPTIONS: Record<ConversionFormat, FormatConfig> = {
  'word-to-pdf': {
    title: 'Convert Word to PDF',
    subtitle: 'High-fidelity conversion preserving formatting, tables, and styles',
    icon: 'file-document-edit-outline',
    sourceExt: '.docx',
    targetExt: '.pdf',
    appBarTitle: 'Word to PDF',
  },
  'pdf-to-word': {
    title: 'Convert PDF to Word',
    subtitle: 'Extract text and layout from PDF into an editable Word document',
    icon: 'file-pdf-box',
    sourceExt: '.pdf',
    targetExt: '.docx',
    appBarTitle: 'PDF to Word',
  },
  'word-to-html': {
    title: 'Convert Word to HTML',
    subtitle: 'Transform your document into clean, semantic HTML markup',
    icon: 'file-document-outline',
    sourceExt: '.docx',
    targetExt: '.html',
    appBarTitle: 'Word to HTML',
  },
  'html-to-pdf': {
    title: 'Convert HTML to PDF',
    subtitle: 'Render HTML content into a polished PDF document',
    icon: 'file-pdf-box',
    sourceExt: '.html',
    targetExt: '.pdf',
    appBarTitle: 'HTML to PDF',
  },
};

const FORMAT_LIST: ConversionFormat[] = ['word-to-pdf', 'pdf-to-word', 'word-to-html', 'html-to-pdf'];

export default function HomeScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const pdfOptions = useAppSelector(selectPdfOptions);

  const [selectedFile, setSelectedFile] = useState<FileInfo | null>(null);
  const [error, setError] = useState<string>('');
  const [snackVisible, setSnackVisible] = useState(false);
  const [conversionFormat, setConversionFormat] = useState<ConversionFormat>('word-to-pdf');
  const [formatMenuOpen, setFormatMenuOpen] = useState(false);

  const heroOpacity = useRef(new Animated.Value(1)).current;
  const heroTranslate = useRef(new Animated.Value(0)).current;

  const formatConfig = FORMAT_OPTIONS[conversionFormat];

  const animateHeroChange = useCallback((newFormat: ConversionFormat) => {
    // Fade out + slide up
    Animated.parallel([
      Animated.timing(heroOpacity, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(heroTranslate, { toValue: -10, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      setConversionFormat(newFormat);
      setFormatMenuOpen(false);
      // Fade in + slide down
      heroTranslate.setValue(10);
      Animated.parallel([
        Animated.spring(heroOpacity, { toValue: 1, friction: 8, tension: 100, useNativeDriver: true }),
        Animated.spring(heroTranslate, { toValue: 0, friction: 8, tension: 100, useNativeDriver: true }),
      ]).start();
    });
  }, [heroOpacity, heroTranslate]);

  const handlePickFile = useCallback(async () => {
    try {
      const sourceType = formatConfig.sourceExt === '.pdf' ? 'pdf' 
        : formatConfig.sourceExt === '.html' ? 'html' : 'docx';
      const file = await pickDocument(sourceType);
      setSelectedFile(file);
      setError('');
    } catch (err: any) {
      if (err.message !== 'No file selected') {
        setError(err.message || 'Failed to pick file');
        setSnackVisible(true);
      }
    }
  }, [formatConfig]);

  const handleConvert = useCallback(() => {
    if (selectedFile) {
      navigation.navigate('Convert', { file: selectedFile, format: conversionFormat });
    }
  }, [selectedFile, navigation, conversionFormat]);

  const handleRemoveFile = useCallback(() => {
    setSelectedFile(null);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header elevated>
        <Appbar.Content title={formatConfig.appBarTitle} titleStyle={styles.appBarTitle} />
      </Appbar.Header>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section — animates on format change */}
        <Animated.View style={{ opacity: heroOpacity, transform: [{ translateY: heroTranslate }] }}>
          <Surface style={[styles.hero, { backgroundColor: theme.colors.primaryContainer }]} elevation={0}>
            <Icon name={formatConfig.icon} size={48} color={theme.colors.onPrimaryContainer} />
            <Text
              variant="headlineSmall"
              style={[styles.heroTitle, { color: theme.colors.onPrimaryContainer }]}
            >
              {formatConfig.title}
            </Text>
            <Text
              variant="bodyMedium"
              style={[styles.heroSubtitle, { color: theme.colors.onPrimaryContainer }]}
            >
              {formatConfig.subtitle}
            </Text>
          </Surface>
        </Animated.View>

        {/* Selected File or Empty State */}
        {selectedFile ? (
          <View style={styles.fileSection}>
            <Text variant="labelLarge" style={[styles.sectionLabel, { color: theme.colors.onSurfaceVariant }]}>
              Selected Document
            </Text>
            <FileCard
              file={selectedFile}
              onRemove={handleRemoveFile}
              onConvert={handleConvert}
            />
            <Button
              mode="contained"
              icon="file-pdf-box"
              onPress={handleConvert}
              style={styles.convertButton}
              contentStyle={styles.convertButtonContent}
            >
              Convert to {formatConfig.targetExt.replace('.', '').toUpperCase()}
            </Button>
          </View>
        ) : (
          <EmptyState
            icon="file-document-plus-outline"
            title="No File Selected"
            description={`Select a ${formatConfig.sourceExt} file from your device to convert it to ${formatConfig.targetExt.replace('.', '').toUpperCase()}`}
            actionLabel="Select File"
            onAction={handlePickFile}
          />
        )}

        {/* Quick Settings Preview */}
        <Surface style={[styles.settingsPreview, { backgroundColor: theme.colors.elevation.level1 }]} elevation={0}>
          <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant }}>
            Current Settings
          </Text>
          <View style={styles.settingsRow}>
            <View style={styles.settingItem}>
              <Icon name="page-layout-body" size={18} color={theme.colors.primary} />
              <Text variant="bodySmall">{pdfOptions.pageSize}</Text>
            </View>
            <View style={styles.settingItem}>
              <Icon
                name={pdfOptions.orientation === 'portrait' ? 'phone-rotate-portrait' : 'phone-rotate-landscape'}
                size={18}
                color={theme.colors.primary}
              />
              <Text variant="bodySmall">{pdfOptions.orientation}</Text>
            </View>
            <View style={styles.settingItem}>
              <Icon name="format-indent-increase" size={18} color={theme.colors.primary} />
              <Text variant="bodySmall">{pdfOptions.margins}</Text>
            </View>
            <View style={styles.settingItem}>
              <Icon name="quality-high" size={18} color={theme.colors.primary} />
              <Text variant="bodySmall">{pdfOptions.quality}</Text>
            </View>
          </View>
        </Surface>
      </ScrollView>

      {/* Format Selector Menu (appears above FABs) */}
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
                onPress={() => animateHeroChange(format)}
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
                  {config.title.replace('Convert ', '')}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Conversion Format FAB */}
      <FAB
        icon="swap-horizontal"
        style={[styles.formatFab, { backgroundColor: theme.colors.secondaryContainer }]}
        color={theme.colors.onSecondaryContainer}
        onPress={() => setFormatMenuOpen(!formatMenuOpen)}
        label="Format"
        size="small"
        accessibilityLabel="Select conversion format"
      />

      {/* Select File FAB */}
      <FAB
        icon="file-plus"
        style={[styles.fab, { backgroundColor: theme.colors.primaryContainer }]}
        color={theme.colors.onPrimaryContainer}
        onPress={handlePickFile}
        label={selectedFile ? 'Change File' : 'Select File'}
        accessibilityLabel="Select a document"
      />

      {/* Error Snackbar */}
      <Snackbar
        visible={snackVisible}
        onDismiss={() => setSnackVisible(false)}
        duration={3000}
        action={{ label: 'Dismiss', onPress: () => setSnackVisible(false) }}
      >
        {error}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  appBarTitle: {
    fontWeight: '700',
  },
  scrollContent: {
    paddingBottom: 80,
  },
  hero: {
    margin: 16,
    padding: 28,
    borderRadius: 24,
    alignItems: 'center',
  },
  heroTitle: {
    marginTop: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  heroSubtitle: {
    marginTop: 4,
    textAlign: 'center',
    opacity: 0.8,
  },
  fileSection: {
    marginTop: 16,
  },
  sectionLabel: {
    marginLeft: 16,
    marginBottom: 4,
  },
  convertButton: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 24,
  },
  convertButtonContent: {
    paddingVertical: 8,
  },
  settingsPreview: {
    margin: 16,
    marginBottom: 24,
    padding: 20,
    borderRadius: 24,
  },
  settingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  settingItem: {
    alignItems: 'center',
    gap: 4,
  },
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
