import React from 'react';
import { Text, View } from 'react-native';
import { Caption, Chip, Divider, Title } from 'react-native-paper';

import { EMPTY_FALLBACK } from '../../constants';
import { DetailChip } from '../../types/sortation';
import { scanHighlight } from '../../utils/scanHighlight';
import { MOCKED_CYCLE_COUNT } from './mocked-data';
import styles from './styles';

type CycleCountDetails = typeof MOCKED_CYCLE_COUNT;

type CycleCountDetailsProps = {
  cycleCountDetails: CycleCountDetails;
  activeRow?: 'product' | 'location';
};

export default function CycleCountDetails({
  cycleCountDetails = MOCKED_CYCLE_COUNT,
  activeRow
}: CycleCountDetailsProps) {
  const { inventoryItem, id, location } = cycleCountDetails;
  const productHighlight = scanHighlight(activeRow === 'product');

  const detailsChips: DetailChip[] = [
    {
      icon: 'identifier',
      label: 'Cycle Count List Id',
      value: id
    },
    {
      icon: 'map-marker',
      label: 'Location',
      value: location?.locationNumber ?? EMPTY_FALLBACK,
      isActive: activeRow === 'location'
    }
  ];

  return (
    <View style={styles.productDetails}>
      <View style={styles.headerRow}>
        <Chip
          icon="barcode"
          selectedColor={productHighlight.color}
          style={[styles.chipDefault, productHighlight.chip]}
          textStyle={[styles.chipText, productHighlight.text]}
        >
          <Text>
            Product Code: <Text style={styles.bold}>{inventoryItem?.product?.productCode}</Text>
          </Text>
        </Chip>
      </View>

      <Divider style={styles.contentDivider} />

      <Title style={styles.title}>{inventoryItem?.product?.name}</Title>
      <Caption style={styles.caption}>{inventoryItem?.product?.description}</Caption>

      {detailsChips.map(({ icon, value, label, isActive }) => {
        const highlight = scanHighlight(isActive);
        return (
          <Chip
            key={label}
            icon={icon}
            selectedColor={highlight.color}
            style={[styles.chipDefault, styles.topSpace, highlight.chip]}
            textStyle={[styles.chipText, highlight.text]}
          >
            <Text>
              {label}: <Text style={styles.bold}>{value}</Text>
            </Text>
          </Chip>
        );
      })}
    </View>
  );
}
