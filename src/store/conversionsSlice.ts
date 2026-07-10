import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { ConversionRecord, ConversionStatus, PdfOptions } from '@/types';
import type { RootState } from './index';

interface ConversionsState {
  records: ConversionRecord[];
  currentConversion: ConversionRecord | null;
}

const initialState: ConversionsState = {
  records: [],
  currentConversion: null,
};

const conversionsSlice = createSlice({
  name: 'conversions',
  initialState,
  reducers: {
    addConversion(state, action: PayloadAction<ConversionRecord>) {
      state.records.unshift(action.payload);
      state.currentConversion = action.payload;
    },
    updateConversionStatus(
      state,
      action: PayloadAction<{
        id: string;
        status: ConversionStatus;
        pdfPath?: string;
        pdfSize?: number;
        completedAt?: string;
        duration?: number;
        error?: string;
      }>
    ) {
      const { id, ...updates } = action.payload;
      const record = state.records.find((r) => r.id === id);
      if (record) {
        Object.assign(record, updates);
      }
      if (state.currentConversion?.id === id) {
        Object.assign(state.currentConversion, updates);
      }
    },
    removeConversion(state, action: PayloadAction<string>) {
      state.records = state.records.filter((r) => r.id !== action.payload);
      if (state.currentConversion?.id === action.payload) {
        state.currentConversion = null;
      }
    },
    clearHistory(state) {
      state.records = [];
      state.currentConversion = null;
    },
    setCurrentConversion(state, action: PayloadAction<ConversionRecord | null>) {
      state.currentConversion = action.payload;
    },
  },
});

export const {
  addConversion,
  updateConversionStatus,
  removeConversion,
  clearHistory,
  setCurrentConversion,
} = conversionsSlice.actions;

// Selectors
export const selectAllConversions = (state: RootState) =>
  state.conversions.records;

export const selectCurrentConversion = (state: RootState) =>
  state.conversions.currentConversion;

export const selectConversionById = (state: RootState, id: string) =>
  state.conversions.records.find((r) => r.id === id);

export const selectCompletedConversions = (state: RootState) =>
  state.conversions.records.filter((r) => r.status === 'completed');

export const selectFailedConversions = (state: RootState) =>
  state.conversions.records.filter((r) => r.status === 'failed');

export const selectConversionCount = (state: RootState) =>
  state.conversions.records.length;

export default conversionsSlice.reducer;
