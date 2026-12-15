import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';

import { useTheme } from '../hooks/useTheme';

type FilterChipProps = {
  label: string;
  active: boolean;
  onPress: () => void;
};

export function FilterChip({
  label,
  active,
  onPress,
}: FilterChipProps) {
  const theme = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.container,
        {
          backgroundColor: active
            ? theme.brand
            : theme.card,
          borderColor: active
            ? theme.brand
            : theme.border,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: active
              ? theme.card
              : theme.subtext,
          },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  label: {
    fontSize: 12,
  },
});
