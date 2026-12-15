import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { AmenityValue } from '../data/types';
import { useTheme } from '../hooks/useTheme';

type AmenityChipProps = {
  label: string;
  value: AmenityValue;
  compact?: boolean;
};

export function AmenityChip({
  label,
  value,
  compact = false,
}: AmenityChipProps) {
  const theme = useTheme();
  const isAvailable = value === true;
  const isUnavailable = value === false;

  const iconName = isAvailable
    ? 'checkmark'
    : isUnavailable
      ? 'close'
      : 'help';

  const statusText = isAvailable
    ? 'available'
    : isUnavailable
      ? 'unavailable'
      : 'not confirmed';

  return (
    <View
      accessibilityLabel={`${label}: ${statusText}`}
      style={[
        styles.container,
        compact && styles.compact,
        {
          backgroundColor: isAvailable
            ? theme.brandSoft
            : 'transparent',
          borderColor: isAvailable
            ? 'transparent'
            : theme.border,
        },
      ]}
    >
      <Ionicons
        name={iconName}
        size={compact ? 12 : 14}
        color={isAvailable ? theme.brand : theme.subtext}
      />
      <Text
        style={[
          styles.label,
          compact && styles.compactLabel,
          {
            color: isAvailable
              ? theme.chipText
              : theme.subtext,
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    borderRadius: 8,
    gap: 5,
  },
  compact: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  compactLabel: {
    fontSize: 11,
  },
});
