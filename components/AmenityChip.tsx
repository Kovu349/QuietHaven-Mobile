import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Fonts } from '../constants/Typography';
import type { AmenityValue } from '../data/types';
import { useTheme } from '../hooks/useTheme';
import { Icon, type IconName } from './Icon';

type AmenityChipProps = {
  label: string;
  value: AmenityValue;
  icon: IconName;
  compact?: boolean;
};

export function AmenityChip({
  label,
  value,
  icon,
  compact = false,
}: AmenityChipProps) {
  const theme = useTheme();
  const isAvailable = value === true;
  const isUnavailable = value === false;

  const statusText = isAvailable
    ? 'available'
    : isUnavailable
      ? 'unavailable'
      : 'not confirmed';

  const displayLabel = isAvailable
    ? label
    : isUnavailable
      ? `No ${label}`
      : `${label}?`;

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
          borderStyle: isAvailable ? 'solid' : 'dashed',
        },
      ]}
    >
      <Icon
        name={icon}
        size={compact ? 12 : 13}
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
        {displayLabel}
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
    fontFamily: Fonts.semibold,
    fontSize: 13,
  },
  compactLabel: {
    fontSize: 11,
  },
});
