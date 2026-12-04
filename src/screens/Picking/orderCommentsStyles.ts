import { StyleSheet } from 'react-native';

import Theme from '../../utils/Theme';

const CARD_RADIUS = 10;

export default StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Theme.spacing.medium,
    paddingHorizontal: Theme.spacing.large,
    paddingVertical: Theme.spacing.medium,
    borderWidth: 1,
    borderColor: Theme.colors.secondaryBackground,
    borderRadius: CARD_RADIUS,
    backgroundColor: Theme.colors.surface
  },
  rowIcon: {
    marginRight: Theme.spacing.medium,
    color: Theme.colors.secondaryForeground
  },
  rowLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: 'bold',
    color: Theme.colors.text
  },
  countPill: {
    minWidth: 24,
    paddingHorizontal: Theme.spacing.small,
    paddingVertical: 2,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: Theme.colors.secondaryBackground
  },
  countText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Theme.colors.secondaryForeground
  },
  rowChevron: {
    marginLeft: Theme.spacing.small,
    color: Theme.colors.disabled
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 31, 52, 0.55)'
  },
  backdropTouchArea: {
    flex: 1
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: Theme.colors.background,
    elevation: 8
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    marginTop: Theme.spacing.small,
    borderRadius: 2,
    backgroundColor: Theme.colors.secondaryBackground
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.large,
    paddingVertical: Theme.spacing.medium
  },
  sheetHeaderText: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap'
  },
  sheetTitle: {
    marginRight: Theme.spacing.small,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: 'bold',
    color: Theme.colors.text
  },
  headerChip: {
    paddingHorizontal: Theme.spacing.small,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: Theme.colors.secondaryBackground
  },
  headerChipText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Theme.colors.secondaryForeground
  },
  sheetContent: {
    padding: Theme.spacing.large
  },
  sectionLabel: {
    marginBottom: Theme.spacing.small,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: 'bold',
    letterSpacing: 0.8,
    color: Theme.colors.secondaryForeground
  },
  commentCard: {
    marginBottom: Theme.spacing.small,
    padding: Theme.spacing.medium,
    borderWidth: 1,
    borderColor: Theme.colors.secondaryBackground,
    borderRadius: CARD_RADIUS,
    backgroundColor: Theme.colors.surface
  },
  commentEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Theme.spacing.small
  },
  commentEyebrowIcon: {
    marginRight: 6,
    color: Theme.colors.secondaryForeground
  },
  commentEyebrow: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: 'bold',
    letterSpacing: 0.8,
    color: Theme.colors.secondaryForeground
  },
  commentText: {
    fontSize: 12,
    lineHeight: 18,
    color: Theme.colors.text
  },
  commentMeta: {
    marginTop: Theme.spacing.small,
    fontSize: 10,
    lineHeight: 14,
    color: Theme.colors.secondaryForeground
  }
});
