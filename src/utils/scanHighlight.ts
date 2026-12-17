import React from 'react';
import { StyleSheet, TextStyle, ViewStyle } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Theme from './Theme';

type ChipIcon = string | (() => JSX.Element);

const CHIP_ICON_SIZE = 18;

export const scanHighlightStyles = StyleSheet.create({
  chip: {
    backgroundColor: Theme.colors.scanHighlight,
    borderWidth: 2,
    borderColor: Theme.colors.primary
  },
  block: {
    backgroundColor: Theme.colors.scanHighlight,
    borderRadius: 4,
    paddingHorizontal: Theme.spacing.small
  },
  row: {
    backgroundColor: Theme.colors.scanHighlight
  },
  text: {
    color: Theme.colors.primary
  },
  chipIcon: {
    lineHeight: CHIP_ICON_SIZE
  }
});

function primaryChipIcon(icon?: ChipIcon): ChipIcon | undefined {
  if (!icon) {
    return undefined;
  }
  const color = Theme.colors.primary;
  const element =
    typeof icon === 'function'
      ? React.cloneElement(icon(), { color })
      : React.createElement(MaterialCommunityIcons, {
          name: icon,
          size: CHIP_ICON_SIZE,
          color,
          style: scanHighlightStyles.chipIcon
        });
  return () => element;
}

type ScanHighlight = {
  chip?: ViewStyle;
  block?: ViewStyle;
  row?: ViewStyle;
  text?: TextStyle;
  color?: string;
  icon: (icon?: ChipIcon) => ChipIcon | undefined;
};

const ACTIVE: ScanHighlight = {
  chip: scanHighlightStyles.chip,
  block: scanHighlightStyles.block,
  row: scanHighlightStyles.row,
  text: scanHighlightStyles.text,
  color: Theme.colors.primary,
  icon: primaryChipIcon
};

const INACTIVE: ScanHighlight = {
  icon: (icon) => icon
};

export function scanHighlight(isActive = false): ScanHighlight {
  return isActive ? ACTIVE : INACTIVE;
}
