import React, { useRef, useEffect } from 'react';
import {
  View,
  Pressable,
  Animated,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DOCK_MARGIN = 16;
const DOCK_WIDTH = SCREEN_WIDTH - DOCK_MARGIN * 2;

interface TabConfig {
  icon: string;
  label: string;
}

const TAB_CONFIG: Record<string, TabConfig> = {
  Home: { icon: 'file-document-outline', label: 'Convert' },
  Batch: { icon: 'file-multiple-outline', label: 'Batch' },
  History: { icon: 'history', label: 'History' },
  Settings: { icon: 'cog-outline', label: 'Settings' },
};

function TabItem({
  routeName,
  isFocused,
  onPress,
  onLongPress,
}: {
  routeName: string;
  isFocused: boolean;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const theme = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const bgOpacity = useRef(new Animated.Value(isFocused ? 1 : 0)).current;
  const iconScale = useRef(new Animated.Value(isFocused ? 1.1 : 1)).current;

  useEffect(() => {
    if (isFocused) {
      // Active tab: lift up, scale icon, show pill background
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: -2,
          friction: 6,
          tension: 300,
          useNativeDriver: true,
        }),
        Animated.spring(iconScale, {
          toValue: 1.15,
          friction: 5,
          tension: 350,
          useNativeDriver: true,
        }),
        Animated.spring(bgOpacity, {
          toValue: 1,
          friction: 6,
          tension: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Inactive: settle back down
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          friction: 6,
          tension: 200,
          useNativeDriver: true,
        }),
        Animated.spring(iconScale, {
          toValue: 1,
          friction: 5,
          tension: 200,
          useNativeDriver: true,
        }),
        Animated.timing(bgOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isFocused, translateY, iconScale, bgOpacity]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.85,
      friction: 3,
      tension: 300,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 400,
      useNativeDriver: true,
    }).start();
  };

  const config = TAB_CONFIG[routeName] || { icon: 'circle', label: routeName };
  const activeColor = theme.colors.primary;
  const inactiveColor = theme.colors.onSurfaceVariant;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={styles.tabItem}
      accessibilityRole="button"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={config.label}
    >
      <Animated.View
        style={[
          styles.tabContent,
          {
            transform: [
              { translateY },
              { scale: scaleAnim },
            ],
          },
        ]}
      >
        {/* Active pill background */}
        <Animated.View
          style={[
            styles.activePill,
            {
              backgroundColor: theme.colors.secondaryContainer,
              opacity: bgOpacity,
            },
          ]}
        />

        {/* Icon */}
        <Animated.View style={{ transform: [{ scale: iconScale }] }}>
          <MaterialDesignIcons
            name={config.icon as any}
            size={22}
            color={isFocused ? activeColor : inactiveColor}
          />
        </Animated.View>

        {/* Label */}
        <Text
          style={[
            styles.label,
            {
              color: isFocused ? activeColor : inactiveColor,
              fontWeight: isFocused ? '600' : '500',
            },
          ]}
          numberOfLines={1}
        >
          {config.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

export default function FloatingDock({ state, descriptors, navigation }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const dockAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animation
    Animated.spring(dockAnim, {
      toValue: 1,
      friction: 8,
      tension: 100,
      useNativeDriver: true,
    }).start();
  }, [dockAnim]);

  const dockTranslateY = dockAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [100, 0],
  });

  const dockOpacity = dockAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <Animated.View
      style={[
        styles.dockWrapper,
        {
          paddingBottom: Math.max(insets.bottom, 8),
          transform: [{ translateY: dockTranslateY }],
          opacity: dockOpacity,
        },
      ]}
    >
      <View
        style={[
          styles.dock,
          {
            backgroundColor: theme.colors.elevation.level2,
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <TabItem
              key={route.key}
              routeName={route.name}
              isFocused={isFocused}
              onPress={onPress}
              onLongPress={onLongPress}
            />
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dockWrapper: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: DOCK_MARGIN,
  },
  dock: {
    flexDirection: 'row',
    borderRadius: 28,
    paddingVertical: 8,
    paddingHorizontal: 8,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    width: '100%',
    maxWidth: 400,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 20,
    overflow: 'hidden',
  },
  activePill: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
  },
  label: {
    fontSize: 11,
    marginTop: 2,
    letterSpacing: 0.2,
  },
});
