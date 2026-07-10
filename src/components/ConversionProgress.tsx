import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, ProgressBar, useTheme, Surface } from 'react-native-paper';
import Icon from '@/components/Icon';
import type { ConversionProgress as ConversionProgressType } from '@/services/converter';

interface ConversionProgressProps {
  progress: ConversionProgressType;
  filename: string;
}

const stageIcons: Record<ConversionProgressType['stage'], string> = {
  reading: 'file-document-outline',
  parsing: 'xml',
  rendering: 'language-html5',
  generating: 'file-pdf-box',
  saving: 'content-save',
};

const stageLabels: Record<ConversionProgressType['stage'], string> = {
  reading: 'Reading document...',
  parsing: 'Parsing DOCX format...',
  rendering: 'Rendering content...',
  generating: 'Generating PDF...',
  saving: 'Saving file...',
};

export function ConversionProgress({ progress, filename }: ConversionProgressProps) {
  const theme = useTheme();

  return (
    <Surface style={[styles.container, { backgroundColor: theme.colors.elevation.level2 }]} elevation={2}>
      <View style={styles.header}>
        <Icon
          name={stageIcons[progress.stage]}
          size={28}
          color={theme.colors.primary}
        />
        <View style={styles.headerText}>
          <Text variant="titleSmall" numberOfLines={1} ellipsizeMode="middle">
            {filename}
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {progress.message || stageLabels[progress.stage]}
          </Text>
        </View>
        <Text variant="labelLarge" style={{ color: theme.colors.primary }}>
          {Math.round(progress.progress)}%
        </Text>
      </View>
      <ProgressBar
        progress={progress.progress / 100}
        color={theme.colors.primary}
        style={styles.progressBar}
      />
      <View style={styles.stages}>
        {(['reading', 'parsing', 'rendering', 'generating', 'saving'] as const).map((stage, index) => {
          const isActive = stage === progress.stage;
          const isCompleted = getStageIndex(progress.stage) > index;
          return (
            <View key={stage} style={styles.stageItem}>
              <Icon
                name={isCompleted ? 'check-circle' : isActive ? 'circle-slice-4' : 'circle-outline'}
                size={16}
                color={
                  isCompleted
                    ? theme.colors.primary
                    : isActive
                    ? theme.colors.tertiary
                    : theme.colors.outlineVariant
                }
              />
            </View>
          );
        })}
      </View>
    </Surface>
  );
}

function getStageIndex(stage: ConversionProgressType['stage']): number {
  const stages: ConversionProgressType['stage'][] = ['reading', 'parsing', 'rendering', 'generating', 'saving'];
  return stages.indexOf(stage);
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 16,
    borderRadius: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerText: {
    flex: 1,
    marginLeft: 12,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    marginBottom: 12,
  },
  stages: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  stageItem: {
    alignItems: 'center',
  },
});
