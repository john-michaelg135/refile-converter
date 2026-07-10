import type { ConversionRecord, FileInfo } from '@/types';

export type ConversionFormat = 'word-to-pdf' | 'pdf-to-word' | 'word-to-html' | 'html-to-pdf';

export type RootStackParamList = {
  MainTabs: undefined;
  Convert: { file: FileInfo; format: ConversionFormat };
  Preview: { record: ConversionRecord };
};

export type MainTabParamList = {
  Home: undefined;
  Batch: undefined;
  History: undefined;
  Settings: undefined;
};
