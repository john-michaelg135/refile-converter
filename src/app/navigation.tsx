import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from 'react-native-paper';

import HomeScreen from '@/screens/HomeScreen';
import HistoryScreen from '@/screens/HistoryScreen';
import BatchScreen from '@/screens/BatchScreen';
import SettingsScreen from '@/screens/SettingsScreen';
import ConvertScreen from '@/screens/ConvertScreen';
import PreviewScreen from '@/screens/PreviewScreen';
import FloatingDock from '@/components/FloatingDock';

import type { RootStackParamList, MainTabParamList } from '@/app/navigationTypes';

export type { RootStackParamList, MainTabParamList } from '@/app/navigationTypes';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  const theme = useTheme();

  return (
    <Tab.Navigator
      tabBar={(props) => <FloatingDock {...props} />}
      screenOptions={{
        headerShown: false,
        // Add padding at the bottom so content doesn't hide behind the floating dock
        tabBarStyle: { position: 'absolute' },
      }}
      sceneContainerStyle={{
        paddingBottom: 100,
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Batch" component={BatchScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const theme = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.surface,
        },
        headerTintColor: theme.colors.onSurface,
        headerTitleStyle: {
          fontWeight: '600',
        },
        contentStyle: {
          backgroundColor: theme.colors.background,
        },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Convert"
        component={ConvertScreen}
        options={{ title: 'Converting...' }}
      />
      <Stack.Screen
        name="Preview"
        component={PreviewScreen}
        options={{ title: 'Preview' }}
      />
    </Stack.Navigator>
  );
}
