import { useThemeContext } from './ThemeProvider';
import type { ThemeTokens } from '../tokens/colors';

export function useThemeTokens(): ThemeTokens {
  return useThemeContext().colors;
}
