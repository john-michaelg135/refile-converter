import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as ReduxProvider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import { store, persistor } from './store';
import { useAppSelector } from './store/hooks';
import { selectThemeMode, selectAccentColor } from './store/settingsSlice';
import { createTheme } from './app/theme';
import { RootNavigator } from './app/navigation';
import { ErrorBoundary } from './components/ErrorBoundary';
import Icon from './components/Icon';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';

const paperSettings = {
  icon: (props: { name: string; size: number; color: string; direction: string }) => (
    <MaterialDesignIcons name={props.name as any} size={props.size} color={props.color} />
  ),
};

function ThemedApp() {
  const systemColorScheme = useColorScheme();
  const themeMode = useAppSelector(selectThemeMode);
  const accentColor = useAppSelector(selectAccentColor) || '#1B6B4D';

  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && systemColorScheme === 'dark');

  const theme = createTheme(accentColor as any, isDark);

  return (
    <PaperProvider theme={theme} settings={paperSettings}>
      <NavigationContainer
        theme={{
          dark: isDark,
          colors: {
            primary: theme.colors.primary,
            background: theme.colors.background,
            card: theme.colors.surface,
            text: theme.colors.onSurface,
            border: theme.colors.outlineVariant,
            notification: theme.colors.error,
          },
        }}
      >
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
          backgroundColor={theme.colors.surface}
        />
        <RootNavigator />
      </NavigationContainer>
    </PaperProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ReduxProvider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <SafeAreaProvider>
            <ThemedApp />
          </SafeAreaProvider>
        </PersistGate>
      </ReduxProvider>
    </ErrorBoundary>
  );
}
