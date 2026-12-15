import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';

import { Fonts } from '../constants/Typography';
import { useTheme } from '../hooks/useTheme';

type FilterChipProps = {
  label: string;
  active: boolean;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
};

export function FilterChip({
  label,
  active,
  onPress,
  icon,
}: FilterChipProps) {
  const theme = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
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
      {icon && (
        <Ionicons
          name={icon}
          size={13}
          color={active ? theme.card : theme.subtext}
        />
      )}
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  label: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
  },
});
