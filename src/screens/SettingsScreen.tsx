import React, { useCallback } from 'react';
import { View, StyleSheet, ScrollView, Pressable } from 'react-native';
import {
  Appbar,
  List,
  Switch,
  RadioButton,
  Text,
  Button,
  Dialog,
  Portal,
  useTheme,
} from 'react-native-paper';
import { useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectSettings,
  setPageSize,
  setOrientation,
  setMargins,
  setQuality,
  setThemeMode,
  setAccentColor,
  setOutputFolder,
  setSaveToDownloads,
  setShowNotification,
  resetSettings,
} from '@/store/settingsSlice';
import type { PageSize, Orientation, MarginPreset, ThemeMode, AccentColor } from '@/types';

const ACCENT_COLORS: { color: AccentColor; label: string }[] = [
  { color: '#1B6B4D', label: 'Green' },
  { color: '#0061A4', label: 'Blue' },
  { color: '#6750A4', label: 'Purple' },
  { color: '#984061', label: 'Pink' },
  { color: '#9C4146', label: 'Rose' },
  { color: '#BA1A1A', label: 'Red' },
  { color: '#8B5000', label: 'Orange' },
  { color: '#7B5800', label: 'Amber' },
  { color: '#5B6300', label: 'Olive' },
  { color: '#00696E', label: 'Teal' },
  { color: '#006590', label: 'Teal' },
  { color: '#36618E', label: 'Steel' },
];

export default function SettingsScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const settings = useAppSelector(selectSettings);

  const [pageSizeDialog, setPageSizeDialog] = useState(false);
  const [orientDialog, setOrientDialog] = useState(false);
  const [marginDialog, setMarginDialog] = useState(false);
  const [themeDialog, setThemeDialog] = useState(false);
  const [resetDialog, setResetDialog] = useState(false);

  const handleReset = useCallback(() => {
    dispatch(resetSettings());
    setResetDialog(false);
  }, [dispatch]);

  const handlePickFolder = useCallback(async () => {
    try {
      const { pick } = require('@react-native-documents/picker');
      const [result] = await pick({
        type: ['public.folder'],
        mode: 'open',
        allowMultiSelection: false,
      });
      if (result?.uri) {
        dispatch(setOutputFolder(result.uri));
      }
    } catch (err: any) {
      // User cancelled or folder picker not supported — fallback to text display
      if (err.message && !err.message.includes('cancel')) {
        // On Android, directory picking may not be supported by all pickers
        // Show a message that they can use the Downloads toggle instead
      }
    }
  }, [dispatch]);

  const cardStyle = [
    styles.card,
    {
      backgroundColor: theme.colors.elevation.level1,
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header elevated>
        <Appbar.Content title="Settings" titleStyle={styles.appBarTitle} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* PDF Output Section */}
        <Text
          variant="labelLarge"
          style={[styles.sectionTitle, { color: theme.colors.primary }]}
        >
          PDF Output
        </Text>
        <View style={cardStyle}>
          <List.Item
            title="Page Size"
            description={settings.defaultPdfOptions.pageSize}
            left={(props) => <List.Icon {...props} icon="page-layout-body" />}
            onPress={() => setPageSizeDialog(true)}
            style={styles.listItem}
          />
          <View style={[styles.separator, { backgroundColor: theme.colors.surfaceVariant }]} />
          <List.Item
            title="Orientation"
            description={settings.defaultPdfOptions.orientation}
            left={(props) => <List.Icon {...props} icon="phone-rotate-portrait" />}
            onPress={() => setOrientDialog(true)}
            style={styles.listItem}
          />
          <View style={[styles.separator, { backgroundColor: theme.colors.surfaceVariant }]} />
          <List.Item
            title="Margins"
            description={settings.defaultPdfOptions.margins}
            left={(props) => <List.Icon {...props} icon="format-indent-increase" />}
            onPress={() => setMarginDialog(true)}
            style={styles.listItem}
          />
          <View style={[styles.separator, { backgroundColor: theme.colors.surfaceVariant }]} />
          <List.Item
            title="Quality"
            description={settings.defaultPdfOptions.quality}
            left={(props) => <List.Icon {...props} icon="quality-high" />}
            onPress={() =>
              dispatch(setQuality(settings.defaultPdfOptions.quality === 'high' ? 'standard' : 'high'))
            }
            right={() => (
              <Switch
                value={settings.defaultPdfOptions.quality === 'high'}
                onValueChange={(v) => dispatch(setQuality(v ? 'high' : 'standard'))}
              />
            )}
            style={styles.listItem}
          />
        </View>

        {/* Theming Section */}
        <Text
          variant="labelLarge"
          style={[styles.sectionTitle, { color: theme.colors.primary }]}
        >
          Theming
        </Text>
        <View style={cardStyle}>
          {/* Theme Mode */}
          <List.Item
            title="Mode"
            description={settings.themeMode}
            left={(props) => <List.Icon {...props} icon="theme-light-dark" />}
            onPress={() => setThemeDialog(true)}
            style={styles.listItem}
          />
          <View style={[styles.separator, { backgroundColor: theme.colors.surfaceVariant }]} />
          {/* Accent Color */}
          <View style={styles.accentSection}>
            <Text variant="bodyMedium" style={{ marginLeft: 16, marginBottom: 12, color: theme.colors.onSurface }}>
              Accent Color
            </Text>
            <View style={styles.colorGrid}>
              {ACCENT_COLORS.map(({ color, label }) => {
                const isSelected = settings.accentColor === color;
                return (
                  <Pressable
                    key={color}
                    onPress={() => dispatch(setAccentColor(color))}
                    style={[
                      styles.colorSwatch,
                      { backgroundColor: color },
                      isSelected && styles.colorSwatchSelected,
                    ]}
                    accessibilityLabel={`${label} accent color`}
                  >
                    {isSelected && (
                      <Text style={styles.checkMark}>✓</Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* General Section */}
        <Text
          variant="labelLarge"
          style={[styles.sectionTitle, { color: theme.colors.primary }]}
        >
          General
        </Text>
        <View style={cardStyle}>
          <List.Item
            title="Auto-save to Downloads"
            left={(props) => <List.Icon {...props} icon="download" />}
            right={() => (
              <Switch
                value={settings.saveToDownloads}
                onValueChange={(v) => dispatch(setSaveToDownloads(v))}
              />
            )}
            style={styles.listItem}
          />
          <View style={[styles.separator, { backgroundColor: theme.colors.surfaceVariant }]} />
          <List.Item
            title="Output folder"
            description={settings.outputFolder || 'Default (app storage)'}
            left={(props) => <List.Icon {...props} icon="folder-open" />}
            onPress={handlePickFolder}
            style={styles.listItem}
          />
          <View style={[styles.separator, { backgroundColor: theme.colors.surfaceVariant }]} />
          <List.Item
            title="Show notifications"
            left={(props) => <List.Icon {...props} icon="bell-outline" />}
            right={() => (
              <Switch
                value={settings.showConversionNotification}
                onValueChange={(v) => dispatch(setShowNotification(v))}
              />
            )}
            style={styles.listItem}
          />
        </View>

        {/* About Section */}
        <Text
          variant="labelLarge"
          style={[styles.sectionTitle, { color: theme.colors.primary }]}
        >
          About
        </Text>
        <View style={cardStyle}>
          <List.Item
            title="Word to PDF Converter"
            description="Version 1.0.0"
            left={(props) => <List.Icon {...props} icon="information-outline" />}
            style={styles.listItem}
          />
          <View style={[styles.separator, { backgroundColor: theme.colors.surfaceVariant }]} />
          <List.Item
            title="Reset to Defaults"
            titleStyle={{ color: theme.colors.error }}
            left={(props) => <List.Icon {...props} icon="restore" color={theme.colors.error} />}
            onPress={() => setResetDialog(true)}
            style={styles.listItem}
          />
        </View>
      </ScrollView>

      {/* Dialogs */}
      <Portal>
        <Dialog visible={pageSizeDialog} onDismiss={() => setPageSizeDialog(false)}>
          <Dialog.Title>Page Size</Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group
              value={settings.defaultPdfOptions.pageSize}
              onValueChange={(v) => { dispatch(setPageSize(v as PageSize)); setPageSizeDialog(false); }}
            >
              <RadioButton.Item label="A4 (210 × 297 mm)" value="A4" />
              <RadioButton.Item label="Letter (8.5 × 11 in)" value="Letter" />
              <RadioButton.Item label="Legal (8.5 × 14 in)" value="Legal" />
            </RadioButton.Group>
          </Dialog.Content>
        </Dialog>

        <Dialog visible={orientDialog} onDismiss={() => setOrientDialog(false)}>
          <Dialog.Title>Orientation</Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group
              value={settings.defaultPdfOptions.orientation}
              onValueChange={(v) => { dispatch(setOrientation(v as Orientation)); setOrientDialog(false); }}
            >
              <RadioButton.Item label="Portrait" value="portrait" />
              <RadioButton.Item label="Landscape" value="landscape" />
            </RadioButton.Group>
          </Dialog.Content>
        </Dialog>

        <Dialog visible={marginDialog} onDismiss={() => setMarginDialog(false)}>
          <Dialog.Title>Margins</Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group
              value={settings.defaultPdfOptions.margins}
              onValueChange={(v) => { dispatch(setMargins(v as MarginPreset)); setMarginDialog(false); }}
            >
              <RadioButton.Item label="Normal (25mm)" value="normal" />
              <RadioButton.Item label="Narrow (13mm)" value="narrow" />
              <RadioButton.Item label="Wide (50mm sides)" value="wide" />
            </RadioButton.Group>
          </Dialog.Content>
        </Dialog>

        <Dialog visible={themeDialog} onDismiss={() => setThemeDialog(false)}>
          <Dialog.Title>Theme</Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group
              value={settings.themeMode}
              onValueChange={(v) => { dispatch(setThemeMode(v as ThemeMode)); setThemeDialog(false); }}
            >
              <RadioButton.Item label="Light" value="light" />
              <RadioButton.Item label="Dark" value="dark" />
              <RadioButton.Item label="System" value="system" />
            </RadioButton.Group>
          </Dialog.Content>
        </Dialog>

        <Dialog visible={resetDialog} onDismiss={() => setResetDialog(false)}>
          <Dialog.Title>Reset Settings</Dialog.Title>
          <Dialog.Content>
            <Text>Reset all settings to their default values?</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setResetDialog(false)}>Cancel</Button>
            <Button onPress={handleReset}>Reset</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appBarTitle: { fontWeight: '700' },
  scroll: { padding: 16, paddingBottom: 80 },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 8,
    marginLeft: 4,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  card: {
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 0,
  },
  listItem: {
    paddingVertical: 4,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 72,
    marginRight: 16,
    opacity: 0.6,
  },
  accentSection: {
    paddingVertical: 12,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
  },
  colorSwatch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSwatchSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
