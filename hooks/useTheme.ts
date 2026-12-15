import { Colors } from '../constants/Colors';
import { useThemePreference } from './ThemeProvider';

export function useTheme() {
  const { scheme } = useThemePreference();
  return Colors[scheme];
}
