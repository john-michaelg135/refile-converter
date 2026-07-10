import { MD3LightTheme, MD3DarkTheme, configureFonts } from 'react-native-paper';
import type { MD3Theme } from 'react-native-paper';
import type { AccentColor } from '@/types';

const fontConfig = {
  displayLarge: { fontFamily: 'System', fontWeight: '400' as const },
  displayMedium: { fontFamily: 'System', fontWeight: '400' as const },
  displaySmall: { fontFamily: 'System', fontWeight: '400' as const },
  headlineLarge: { fontFamily: 'System', fontWeight: '400' as const },
  headlineMedium: { fontFamily: 'System', fontWeight: '400' as const },
  headlineSmall: { fontFamily: 'System', fontWeight: '400' as const },
  titleLarge: { fontFamily: 'System', fontWeight: '500' as const },
  titleMedium: { fontFamily: 'System', fontWeight: '500' as const },
  titleSmall: { fontFamily: 'System', fontWeight: '500' as const },
  bodyLarge: { fontFamily: 'System', fontWeight: '400' as const },
  bodyMedium: { fontFamily: 'System', fontWeight: '400' as const },
  bodySmall: { fontFamily: 'System', fontWeight: '400' as const },
  labelLarge: { fontFamily: 'System', fontWeight: '500' as const },
  labelMedium: { fontFamily: 'System', fontWeight: '500' as const },
  labelSmall: { fontFamily: 'System', fontWeight: '500' as const },
};

// Color palettes per accent color
interface ColorPalette {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  background: string;
  surface: string;
  elevation1: string;
  elevation2: string;
  // Dark mode
  darkPrimary: string;
  darkPrimaryContainer: string;
  darkOnPrimaryContainer: string;
  darkBackground: string;
  darkSurface: string;
  darkElevation1: string;
  darkElevation2: string;
}

const ACCENT_PALETTES: Record<AccentColor, ColorPalette> = {
  '#1B6B4D': { // Green
    primary: '#1B6B4D', onPrimary: '#FFFFFF', primaryContainer: '#A4F5C8', onPrimaryContainer: '#002114',
    secondary: '#4D6357', secondaryContainer: '#D0E8D8', onSecondaryContainer: '#0B1F15',
    background: '#FBFDF8', surface: '#FBFDF8', elevation1: '#EFF5EF', elevation2: '#E8F0E9',
    darkPrimary: '#88D8AD', darkPrimaryContainer: '#005237', darkOnPrimaryContainer: '#A4F5C8',
    darkBackground: '#191C1A', darkSurface: '#191C1A', darkElevation1: '#1F2D24', darkElevation2: '#233628',
  },
  '#0061A4': { // Blue
    primary: '#0061A4', onPrimary: '#FFFFFF', primaryContainer: '#D1E4FF', onPrimaryContainer: '#001D36',
    secondary: '#535F70', secondaryContainer: '#D7E3F7', onSecondaryContainer: '#101C2B',
    background: '#FDFCFF', surface: '#FDFCFF', elevation1: '#EEF3FA', elevation2: '#E7EEF7',
    darkPrimary: '#9ECAFF', darkPrimaryContainer: '#00497D', darkOnPrimaryContainer: '#D1E4FF',
    darkBackground: '#1A1C1E', darkSurface: '#1A1C1E', darkElevation1: '#202830', darkElevation2: '#243038',
  },
  '#9C4146': { // Rose
    primary: '#9C4146', onPrimary: '#FFFFFF', primaryContainer: '#FFDAD8', onPrimaryContainer: '#410009',
    secondary: '#775656', secondaryContainer: '#FFD9D8', onSecondaryContainer: '#2C1515',
    background: '#FFFBFF', surface: '#FFFBFF', elevation1: '#FAF0F0', elevation2: '#F6E9E9',
    darkPrimary: '#FFB3B1', darkPrimaryContainer: '#7E2A30', darkOnPrimaryContainer: '#FFDAD8',
    darkBackground: '#201A1A', darkSurface: '#201A1A', darkElevation1: '#2D2222', darkElevation2: '#352828',
  },
  '#7B5800': { // Amber
    primary: '#7B5800', onPrimary: '#FFFFFF', primaryContainer: '#FFDEA6', onPrimaryContainer: '#271900',
    secondary: '#6B5D3F', secondaryContainer: '#F4E0BB', onSecondaryContainer: '#241A04',
    background: '#FFFBFF', surface: '#FFFBFF', elevation1: '#F9F3EB', elevation2: '#F5EFE5',
    darkPrimary: '#F5BF48', darkPrimaryContainer: '#5D4200', darkOnPrimaryContainer: '#FFDEA6',
    darkBackground: '#1E1B16', darkSurface: '#1E1B16', darkElevation1: '#2A2620', darkElevation2: '#322D25',
  },
  '#6750A4': { // Purple
    primary: '#6750A4', onPrimary: '#FFFFFF', primaryContainer: '#EADDFF', onPrimaryContainer: '#21005D',
    secondary: '#625B71', secondaryContainer: '#E8DEF8', onSecondaryContainer: '#1D192B',
    background: '#FFFBFE', surface: '#FFFBFE', elevation1: '#F6F0FA', elevation2: '#F0EAF6',
    darkPrimary: '#D0BCFF', darkPrimaryContainer: '#4F378B', darkOnPrimaryContainer: '#EADDFF',
    darkBackground: '#1C1B1F', darkSurface: '#1C1B1F', darkElevation1: '#252330', darkElevation2: '#2D2A38',
  },
  '#00696E': { // Teal
    primary: '#00696E', onPrimary: '#FFFFFF', primaryContainer: '#9CF1F7', onPrimaryContainer: '#002021',
    secondary: '#4A6365', secondaryContainer: '#CCE8EA', onSecondaryContainer: '#051F21',
    background: '#FAFDFC', surface: '#FAFDFC', elevation1: '#ECF5F4', elevation2: '#E5F0F0',
    darkPrimary: '#80D4DA', darkPrimaryContainer: '#004F53', darkOnPrimaryContainer: '#9CF1F7',
    darkBackground: '#191C1C', darkSurface: '#191C1C', darkElevation1: '#1E2C2D', darkElevation2: '#233435',
  },
  '#BA1A1A': { // Red
    primary: '#BA1A1A', onPrimary: '#FFFFFF', primaryContainer: '#FFDAD6', onPrimaryContainer: '#410002',
    secondary: '#775652', secondaryContainer: '#FFDAD6', onSecondaryContainer: '#2C1512',
    background: '#FFFBFF', surface: '#FFFBFF', elevation1: '#FBF0EF', elevation2: '#F8E9E8',
    darkPrimary: '#FFB4AB', darkPrimaryContainer: '#930009', darkOnPrimaryContainer: '#FFDAD6',
    darkBackground: '#201A19', darkSurface: '#201A19', darkElevation1: '#2E2120', darkElevation2: '#362726',
  },
  '#006590': { // Teal
    primary: '#006590', onPrimary: '#FFFFFF', primaryContainer: '#C8E6FF', onPrimaryContainer: '#001E2F',
    secondary: '#4E616D', secondaryContainer: '#D2E5F4', onSecondaryContainer: '#0A1E28',
    background: '#FBFCFF', surface: '#FBFCFF', elevation1: '#EDF4FA', elevation2: '#E6EFF7',
    darkPrimary: '#88CEFF', darkPrimaryContainer: '#004C6E', darkOnPrimaryContainer: '#C8E6FF',
    darkBackground: '#191C1E', darkSurface: '#191C1E', darkElevation1: '#1E2A30', darkElevation2: '#233138',
  },
  '#984061': { // Pink
    primary: '#984061', onPrimary: '#FFFFFF', primaryContainer: '#FFD9E4', onPrimaryContainer: '#3E001E',
    secondary: '#74565E', secondaryContainer: '#FFD9E4', onSecondaryContainer: '#2B151C',
    background: '#FFFBFF', surface: '#FFFBFF', elevation1: '#FAF0F3', elevation2: '#F6E9EE',
    darkPrimary: '#FFB0C9', darkPrimaryContainer: '#7B2949', darkOnPrimaryContainer: '#FFD9E4',
    darkBackground: '#201A1C', darkSurface: '#201A1C', darkElevation1: '#2D2225', darkElevation2: '#35282C',
  },
  '#5B6300': { // Olive
    primary: '#5B6300', onPrimary: '#FFFFFF', primaryContainer: '#E0EA73', onPrimaryContainer: '#1A1E00',
    secondary: '#5E6044', secondaryContainer: '#E3E4C1', onSecondaryContainer: '#1B1D07',
    background: '#FEFDF3', surface: '#FEFDF3', elevation1: '#F4F4E8', elevation2: '#EFEFE2',
    darkPrimary: '#C4CE5A', darkPrimaryContainer: '#444B00', darkOnPrimaryContainer: '#E0EA73',
    darkBackground: '#1C1C16', darkSurface: '#1C1C16', darkElevation1: '#262620', darkElevation2: '#2E2E26',
  },
  '#36618E': { // Steel
    primary: '#36618E', onPrimary: '#FFFFFF', primaryContainer: '#D1E4FF', onPrimaryContainer: '#001D36',
    secondary: '#535F70', secondaryContainer: '#D7E3F7', onSecondaryContainer: '#101C2B',
    background: '#FDFCFF', surface: '#FDFCFF', elevation1: '#EDF2F9', elevation2: '#E6EDF6',
    darkPrimary: '#9FC9FB', darkPrimaryContainer: '#1B4975', darkOnPrimaryContainer: '#D1E4FF',
    darkBackground: '#1A1C1E', darkSurface: '#1A1C1E', darkElevation1: '#20282E', darkElevation2: '#253036',
  },
  '#8B5000': { // Orange
    primary: '#8B5000', onPrimary: '#FFFFFF', primaryContainer: '#FFDCBE', onPrimaryContainer: '#2D1600',
    secondary: '#715A41', secondaryContainer: '#FDDCBC', onSecondaryContainer: '#281805',
    background: '#FFFBFF', surface: '#FFFBFF', elevation1: '#F9F2EB', elevation2: '#F5ECE4',
    darkPrimary: '#FFB871', darkPrimaryContainer: '#6A3B00', darkOnPrimaryContainer: '#FFDCBE',
    darkBackground: '#1F1B16', darkSurface: '#1F1B16', darkElevation1: '#2B2620', darkElevation2: '#332E26',
  },
};

export function createTheme(accentColor: AccentColor, isDark: boolean): MD3Theme {
  const palette = ACCENT_PALETTES[accentColor] || ACCENT_PALETTES['#1B6B4D'];

  if (isDark) {
    return {
      ...MD3DarkTheme,
      colors: {
        ...MD3DarkTheme.colors,
        primary: palette.darkPrimary,
        onPrimary: '#003825',
        primaryContainer: palette.darkPrimaryContainer,
        onPrimaryContainer: palette.darkOnPrimaryContainer,
        secondary: '#B4CCBD',
        onSecondary: '#203529',
        secondaryContainer: '#364B3F',
        onSecondaryContainer: '#D0E8D8',
        background: palette.darkBackground,
        onBackground: '#E1E3DE',
        surface: palette.darkSurface,
        onSurface: '#E1E3DE',
        surfaceVariant: '#404943',
        onSurfaceVariant: '#C0C9C1',
        outline: '#8A938C',
        outlineVariant: '#404943',
        error: '#FFB4AB',
        onError: '#690005',
        errorContainer: '#93000A',
        onErrorContainer: '#FFDAD6',
        elevation: {
          level0: 'transparent',
          level1: palette.darkElevation1,
          level2: palette.darkElevation2,
          level3: palette.darkElevation2,
          level4: palette.darkElevation2,
          level5: palette.darkElevation2,
        },
        surfaceDisabled: 'rgba(225, 227, 222, 0.12)',
        onSurfaceDisabled: 'rgba(225, 227, 222, 0.38)',
        backdrop: 'rgba(44, 50, 46, 0.4)',
        inverseSurface: '#E1E3DE',
        inverseOnSurface: '#191C1A',
        inversePrimary: accentColor,
        shadow: '#000000',
        scrim: '#000000',
        tertiary: '#A5CCDF',
        onTertiary: '#073543',
        tertiaryContainer: '#244C5B',
        onTertiaryContainer: '#C1E8FB',
      },
      fonts: configureFonts({ config: fontConfig }),
    };
  }

  return {
    ...MD3LightTheme,
    colors: {
      ...MD3LightTheme.colors,
      primary: palette.primary,
      onPrimary: palette.onPrimary,
      primaryContainer: palette.primaryContainer,
      onPrimaryContainer: palette.onPrimaryContainer,
      secondary: palette.secondary,
      onSecondary: '#FFFFFF',
      secondaryContainer: palette.secondaryContainer,
      onSecondaryContainer: palette.onSecondaryContainer,
      background: palette.background,
      onBackground: '#191C1A',
      surface: palette.surface,
      onSurface: '#191C1A',
      surfaceVariant: '#DCE5DD',
      onSurfaceVariant: '#404943',
      outline: '#707973',
      outlineVariant: '#C0C9C1',
      error: '#BA1A1A',
      onError: '#FFFFFF',
      errorContainer: '#FFDAD6',
      onErrorContainer: '#410002',
      elevation: {
        level0: 'transparent',
        level1: palette.elevation1,
        level2: palette.elevation2,
        level3: palette.elevation2,
        level4: palette.elevation2,
        level5: palette.elevation2,
      },
      surfaceDisabled: 'rgba(25, 28, 26, 0.12)',
      onSurfaceDisabled: 'rgba(25, 28, 26, 0.38)',
      backdrop: 'rgba(44, 50, 46, 0.4)',
      inverseSurface: '#2E312F',
      inverseOnSurface: '#F0F1EC',
      inversePrimary: palette.darkPrimary,
      shadow: '#000000',
      scrim: '#000000',
      tertiary: '#3D6373',
      onTertiary: '#FFFFFF',
      tertiaryContainer: '#C1E8FB',
      onTertiaryContainer: '#001F29',
    },
    fonts: configureFonts({ config: fontConfig }),
  };
}

// Keep legacy exports for backward compat
export const lightTheme = createTheme('#1B6B4D', false);
export const darkTheme = createTheme('#1B6B4D', true);
