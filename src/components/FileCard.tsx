import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, IconButton, useTheme } from 'react-native-paper';
import Icon from '@/components/Icon';
import { formatFileSize } from '@/services/fileService';
import type { FileInfo } from '@/types';

interface FileCardProps {
  file: FileInfo;
  onRemove?: () => void;
  onConvert?: () => void;
  showActions?: boolean;
}

export function FileCard({ file, onRemove, onConvert, showActions = true }: FileCardProps) {
  const theme = useTheme();

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.elevation.level1 }]} mode="elevated">
      <Card.Content style={styles.content}>
        <View style={styles.iconContainer}>
          <Icon
            name="file-word"
            size={40}
            color={theme.colors.primary}
          />
        </View>
        <View style={styles.info}>
          <Text
            variant="titleMedium"
            numberOfLines={1}
            ellipsizeMode="middle"
            style={styles.filename}
          >
            {file.name}
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {formatFileSize(file.size)}
          </Text>
        </View>
        {showActions && (
          <View style={styles.actions}>
            {onConvert && (
              <IconButton
                icon="file-pdf-box"
                iconColor={theme.colors.primary}
                size={24}
                onPress={onConvert}
                accessibilityLabel="Convert to PDF"
              />
            )}
            {onRemove && (
              <IconButton
                icon="close"
                iconColor={theme.colors.error}
                size={20}
                onPress={onRemove}
                accessibilityLabel="Remove file"
              />
            )}
          </View>
        )}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: 6,
    marginHorizontal: 16,
    borderRadius: 12,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  iconContainer: {
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  filename: {
    marginBottom: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
