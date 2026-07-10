export type ConversionStatus = 'pending' | 'converting' | 'completed' | 'failed';

export type PageSize = 'A4' | 'Letter' | 'Legal';
export type Orientation = 'portrait' | 'landscape';
export type MarginPreset = 'normal' | 'narrow' | 'wide';
export type ThemeMode = 'light' | 'dark' | 'system';

export interface MarginValues {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface PdfOptions {
  pageSize: PageSize;
  orientation: Orientation;
  margins: MarginPreset;
  quality: 'standard' | 'high';
}

export interface ConversionRecord {
  id: string;
  filename: string;
  sourcePath: string;
  pdfPath: string;
  htmlContent?: string;
  fileSize: number;
  pdfSize?: number;
  status: ConversionStatus;
  createdAt: string;
  completedAt?: string;
  duration?: number;
  options: PdfOptions;
  error?: string;
}

export interface BatchItem {
  id: string;
  filename: string;
  sourcePath: string;
  fileSize: number;
  status: ConversionStatus;
  progress: number;
  pdfPath?: string;
  error?: string;
}

export type AccentColor = 
  | '#1B6B4D'  // Green (default)
  | '#0061A4'  // Blue
  | '#9C4146'  // Rose
  | '#7B5800'  // Amber
  | '#6750A4'  // Purple
  | '#00696E'  // Teal
  | '#BA1A1A'  // Red
  | '#006590'  // Teal
  | '#984061'  // Pink
  | '#5B6300'  // Olive
  | '#36618E'  // Steel
  | '#8B5000'; // Orange

export interface AppSettings {
  defaultPdfOptions: PdfOptions;
  themeMode: ThemeMode;
  accentColor: AccentColor;
  saveToDownloads: boolean;
  outputFolder: string;
  showConversionNotification: boolean;
}

export interface FileInfo {
  name: string;
  path: string;
  size: number;
  uri: string;
  type?: string;
}

export const DEFAULT_PDF_OPTIONS: PdfOptions = {
  pageSize: 'A4',
  orientation: 'portrait',
  margins: 'normal',
  quality: 'high',
};

export const DEFAULT_SETTINGS: AppSettings = {
  defaultPdfOptions: DEFAULT_PDF_OPTIONS,
  themeMode: 'system',
  accentColor: '#1B6B4D',
  saveToDownloads: false,
  outputFolder: '',
  showConversionNotification: true,
};

export const MARGIN_VALUES: Record<MarginPreset, MarginValues> = {
  normal: { top: 25, bottom: 25, left: 25, right: 25 },
  narrow: { top: 13, bottom: 13, left: 13, right: 13 },
  wide: { top: 25, bottom: 25, left: 50, right: 50 },
};
