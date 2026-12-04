import { StyleSheet } from 'react-native';

import Theme from '../../utils/Theme';

export default StyleSheet.create({
  row: {
    height: 28,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Theme.spacing.small,
    paddingLeft: 4,
    paddingRight: Theme.spacing.small,
    borderRadius: 4,
    backgroundColor: '#ebebeb'
  },
  rowIcon: {
    padding: 4,
    color: '#6c6c6c'
  },
  rowLabel: {
    flex: 1,
    marginLeft: 4,
    fontSize: 12,
    color: Theme.colors.text
  },
  rowIcons: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  rowChevron: {
    marginLeft: Theme.spacing.small,
    color: Theme.colors.secondaryForeground
  },
  rowInstructionIcon: {
    marginLeft: 6
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  badgeSpacing: {
    marginLeft: 4
  },
  instructionIcon: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  dialogTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: 'bold',
    color: Theme.colors.text
  },
  dialogSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: Theme.colors.secondaryForeground
  },
  instruction: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: Theme.spacing.medium,
    paddingHorizontal: Theme.spacing.large
  },
  instructionSeparated: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Theme.colors.secondaryBackground
  },
  instructionText: {
    flex: 1,
    marginLeft: Theme.spacing.medium
  },
  instructionTitle: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 'bold',
    color: Theme.colors.text
  },
  instructionDescription: {
    fontSize: 12,
    lineHeight: 17,
    color: Theme.colors.secondaryForeground
  }
});
