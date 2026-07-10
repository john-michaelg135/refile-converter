import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type {
  AppSettings,
  PdfOptions,
  PageSize,
  Orientation,
  MarginPreset,
  ThemeMode,
  AccentColor,
} from '@/types';
import { DEFAULT_SETTINGS } from '@/types';
import type { RootState } from './index';

interface SettingsState {
  settings: AppSettings;
}

const initialState: SettingsState = {
  settings: DEFAULT_SETTINGS,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    updatePdfOptions(state, action: PayloadAction<Partial<PdfOptions>>) {
      state.settings.defaultPdfOptions = {
        ...state.settings.defaultPdfOptions,
        ...action.payload,
      };
    },
    setPageSize(state, action: PayloadAction<PageSize>) {
      state.settings.defaultPdfOptions.pageSize = action.payload;
    },
    setOrientation(state, action: PayloadAction<Orientation>) {
      state.settings.defaultPdfOptions.orientation = action.payload;
    },
    setMargins(state, action: PayloadAction<MarginPreset>) {
      state.settings.defaultPdfOptions.margins = action.payload;
    },
    setQuality(state, action: PayloadAction<'standard' | 'high'>) {
      state.settings.defaultPdfOptions.quality = action.payload;
    },
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.settings.themeMode = action.payload;
    },
    setAccentColor(state, action: PayloadAction<AccentColor>) {
      state.settings.accentColor = action.payload;
    },
    setOutputFolder(state, action: PayloadAction<string>) {
      state.settings.outputFolder = action.payload;
    },
    setSaveToDownloads(state, action: PayloadAction<boolean>) {
      state.settings.saveToDownloads = action.payload;
    },
    setShowNotification(state, action: PayloadAction<boolean>) {
      state.settings.showConversionNotification = action.payload;
    },
    resetSettings(state) {
      state.settings = DEFAULT_SETTINGS;
    },
  },
});

export const {
  updatePdfOptions,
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
} = settingsSlice.actions;

// Selectors
export const selectSettings = (state: RootState) => state.settings.settings;

export const selectPdfOptions = (state: RootState) =>
  state.settings.settings.defaultPdfOptions;

export const selectThemeMode = (state: RootState) =>
  state.settings.settings.themeMode;

export const selectAccentColor = (state: RootState) =>
  state.settings.settings.accentColor;

export const selectSaveToDownloads = (state: RootState) =>
  state.settings.settings.saveToDownloads;

export default settingsSlice.reducer;
