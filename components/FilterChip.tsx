import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';

import { Fonts } from '../constants/Typography';
import { useTheme } from '../hooks/useTheme';
import { Icon, type IconName } from './Icon';

type FilterChipProps = {
  label: string;
  active: boolean;
  onPress: () => void;
  icon?: IconName;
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
        <Icon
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
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
    marginRight: 7,
    borderWidth: 1,
  },
  label: {
    fontFamily: Fonts.semibold,
    fontSize: 11.5,
  },
});
