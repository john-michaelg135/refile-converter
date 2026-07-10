import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, IconButton, Chip, useTheme } from 'react-native-paper';
import Icon from '@/components/Icon';
import { formatFileSize } from '@/services/fileService';
import type { ConversionRecord } from '@/types';

interface HistoryItemProps {
  record: ConversionRecord;
  onPress: () => void;
  onShare?: () => void;
  onDelete?: () => void;
}

const statusConfig = {
  completed: { icon: 'check-circle', color: '#4CAF50', label: 'Completed' },
  failed: { icon: 'alert-circle', color: '#F44336', label: 'Failed' },
  converting: { icon: 'loading', color: '#FF9800', label: 'Converting' },
  pending: { icon: 'clock-outline', color: '#9E9E9E', label: 'Pending' },
};

export function HistoryItem({ record, onPress, onShare, onDelete }: HistoryItemProps) {
  const theme = useTheme();
  const status = statusConfig[record.status];
  const date = new Date(record.createdAt);

  return (
    <Card
      style={[styles.card, { backgroundColor: theme.colors.elevation.level1 }]}
      mode="elevated"
      onPress={onPress}
      accessibilityLabel={`${record.filename}, ${status.label}`}
    >
      <Card.Content style={styles.content}>
        <View style={styles.left}>
          <Icon
            name="file-pdf-box"
            size={36}
            color={record.status === 'completed' ? theme.colors.error : theme.colors.outlineVariant}
          />
        </View>
        <View style={styles.middle}>
          <Text variant="titleSmall" numberOfLines={1} ellipsizeMode="middle">
            {record.filename}
          </Text>
          <View style={styles.meta}>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {date.toLocaleDateString()} · {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <View style={styles.chips}>
            <Chip
              icon={() => <Icon name={status.icon} size={14} color={status.color} />}
              textStyle={{ fontSize: 11 }}
              style={styles.chip}
              compact
            >
              {status.label}
            </Chip>
            {record.pdfSize && (
              <Chip textStyle={{ fontSize: 11 }} style={styles.chip} compact>
                {formatFileSize(record.pdfSize)}
              </Chip>
            )}
            {record.duration && (
              <Chip textStyle={{ fontSize: 11 }} style={styles.chip} compact>
                {(record.duration / 1000).toFixed(1)}s
              </Chip>
            )}
          </View>
        </View>
        <View style={styles.right}>
          {record.status === 'completed' && onShare && (
            <IconButton
              icon="share-variant"
              size={20}
              onPress={onShare}
              accessibilityLabel="Share PDF"
            />
          )}
          {onDelete && (
            <IconButton
              icon="delete-outline"
              size={20}
              iconColor={theme.colors.error}
              onPress={onDelete}
              accessibilityLabel="Delete record"
            />
          )}
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: 4,
    marginHorizontal: 16,
    borderRadius: 12,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  left: {
    marginRight: 12,
  },
  middle: {
    flex: 1,
  },
  meta: {
    marginTop: 2,
  },
  chips: {
    flexDirection: 'row',
    marginTop: 6,
    gap: 4,
  },
  chip: {
    height: 24,
  },
  right: {
    flexDirection: 'column',
    alignItems: 'center',
  },
});
