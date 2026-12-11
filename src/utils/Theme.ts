import { DefaultTheme } from 'react-native-paper';

// Set by scripts/apply_branding.sh from the brand's settings.json; keep each on one line.
export const brandPrimaryColor: string | null = null;
export const brandScanHighlightColor: string | null = null;

export default {
  ...DefaultTheme,
  fonts: {
    ...DefaultTheme.fonts,
    regular: {
      ...DefaultTheme.fonts.regular,
      fontSize: 16
    }
  },
  colors: {
    ...DefaultTheme.colors,
    primary: brandPrimaryColor ?? '#20345c',
    scanHighlight: brandScanHighlightColor ?? '#E3EEFD',
    selectedBackground: '#E8F0FE',
    secondaryBackground: '#e9ecef',
    secondaryForeground: '#495057',
    danger: '#B00020',
    successForeground: '#1F9D6B',
    successBackground: '#E6F5EE',
    infoForeground: '#5B6AD0',
    infoBackground: '#EEF0FB',
    warningForeground: '#8A6D3B',
    warningBackground: '#FBEAD0'
  },
  spacing: {
    small: 8,
    medium: 12,
    large: 16
  }
};
