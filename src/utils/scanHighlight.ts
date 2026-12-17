import { StyleSheet, TextStyle, ViewStyle } from 'react-native';
import Theme from './Theme';

export const scanHighlightStyles = StyleSheet.create({
  chip: {
    backgroundColor: Theme.colors.scanHighlight,
    borderWidth: 2,
    borderColor: Theme.colors.primary
  },
  block: {
    backgroundColor: Theme.colors.scanHighlight,
    borderRadius: 4,
    marginHorizontal: -Theme.spacing.small,
    paddingHorizontal: Theme.spacing.small
  },
  row: {
    backgroundColor: Theme.colors.scanHighlight
  },
  text: {
    color: Theme.colors.primary
  }
});

type ScanHighlight = {
  chip?: ViewStyle;
  block?: ViewStyle;
  row?: ViewStyle;
  text?: TextStyle;
  color?: string;
};

const ACTIVE: ScanHighlight = {
  chip: scanHighlightStyles.chip,
  block: scanHighlightStyles.block,
  row: scanHighlightStyles.row,
  text: scanHighlightStyles.text,
  color: Theme.colors.primary
};

const INACTIVE: ScanHighlight = {};

export function scanHighlight(isActive = false): ScanHighlight {
  return isActive ? ACTIVE : INACTIVE;
}
