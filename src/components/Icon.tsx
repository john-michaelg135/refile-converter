import React, { useRef, useCallback } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';

/**
 * Material You / Pixel-style icon component.
 *
 * - Renders clean, monochrome (black) outlined Material Design icons
 *   matching Google's Material You / Pixel design language
 * - On press: spring-based scale bounce + subtle rotation
 *   mimicking Pixel dynamic icon interactions
 * - Default color is Material You surface-on (#1C1B1F) for a clean,
 *   understated look that lets content breathe
 */

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  style?: any;
}

export default function Icon({ name, size = 24, color, style }: IconProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = useCallback(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0.78,
        friction: 3,
        tension: 200,
        useNativeDriver: true,
      }),
      Animated.spring(rotateAnim, {
        toValue: 1,
        friction: 4,
        tension: 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnim, rotateAnim]);

  const handlePressOut = useCallback(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 400,
        useNativeDriver: true,
      }),
      Animated.spring(rotateAnim, {
        toValue: 0,
        friction: 4,
        tension: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnim, rotateAnim]);

  const rotateInterpolation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-8deg'],
  });

  // Material You on-surface color — clean monochrome black
  const iconColor = color || '#1C1B1F';

  return (
    <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut} hitSlop={4}>
      <Animated.View
        style={[
          styles.container,
          {
            width: size,
            height: size,
            transform: [
              { scale: scaleAnim },
              { rotate: rotateInterpolation },
            ],
          },
          style,
        ]}
      >
        <MaterialDesignIcons
          name={name as any}
          size={size}
          color={iconColor}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
